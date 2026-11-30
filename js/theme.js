/* Appearance. Light is the default. Students can choose Dark or "Same as my phone" in Settings.
   This file loads in <head>, before the page is drawn, so there's no flash of the wrong colours. */
window.FS = window.FS || {};

FS.theme = (function () {
  var KEY = 'firstStepsNiagara.v1'; // same as FS.config.storageKey
  var media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function saved() {
    try {
      var d = JSON.parse(window.localStorage.getItem(KEY)) || {};
      return d.theme === 'dark' || d.theme === 'auto' ? d.theme : 'light';
    } catch (e) {
      return 'light';
    }
  }

  function apply(choice) {
    var dark = choice === 'dark' || (choice === 'auto' && !!media && media.matches);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#000000' : '#f2f2f7');
  }

  var current = saved();
  apply(current);
  // "Same as my phone" follows the phone when it switches between light and dark.
  if (media && media.addEventListener) {
    media.addEventListener('change', function () { if (current === 'auto') apply('auto'); });
  }

  return {
    get: function () { return current; },
    set: function (choice) { current = choice; apply(choice); },
  };
})();
