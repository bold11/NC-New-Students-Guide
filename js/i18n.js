/* Translations. t('home.title') returns the text in the current language,
   or the English text if that language doesn't have it yet. */
window.FS = window.FS || {};
FS.lang = FS.lang || {};

FS.i18n = (function () {
  var current = 'en';
  var warned = {};

  function lookup(obj, path) {
    var parts = path.split('.');
    var v = obj;
    for (var i = 0; i < parts.length; i++) {
      if (v == null) return undefined;
      v = v[parts[i]];
    }
    return v;
  }

  function info(code) {
    var list = FS.config.languages;
    for (var i = 0; i < list.length; i++) if (list[i].code === code) return list[i];
    return list[0];
  }

  return {
    code: function () { return current; },
    info: function () { return info(current); },
    ready: function () { return FS.config.languages.filter(function (l) { return l.ready; }); },

    // Raw value (string, array or object) with English fallback.
    get: function (path) {
      var v = FS.lang[current] ? lookup(FS.lang[current], path) : undefined;
      if (v === undefined || v === '') v = lookup(FS.lang.en, path);
      return v;
    },

    // Text with {placeholders} filled in.
    t: function (path, vars) {
      var v = this.get(path);
      if (typeof v !== 'string') {
        if (!warned[path]) { warned[path] = true; console.warn('[i18n] missing text:', path); }
        return path;
      }
      if (!vars) return v;
      return v.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] !== undefined ? vars[k] : m; });
    },

    // Guess a language from the phone's settings, only among ready languages.
    detect: function () {
      var wanted = (navigator.languages || [navigator.language || 'en']).map(function (l) { return String(l).slice(0, 2).toLowerCase(); });
      var ready = this.ready().map(function (l) { return l.code; });
      for (var i = 0; i < wanted.length; i++) if (ready.indexOf(wanted[i]) !== -1) return wanted[i];
      return 'en';
    },

    // Loads lang/<code>.js (a classic script, so it also works when opened as a file) and switches to it.
    use: function (code) {
      var lang = info(code);
      if (!lang.ready) code = 'en';
      function apply() {
        current = FS.lang[code] ? code : 'en';
        var l = info(current);
        document.documentElement.lang = l.htmlLang;
        document.documentElement.dir = 'ltr';
      }
      if (FS.lang[code]) { apply(); return Promise.resolve(); }
      return new Promise(function (resolve) {
        var s = document.createElement('script');
        s.src = 'lang/' + code + '.js';
        s.onload = function () { apply(); resolve(); };
        s.onerror = function () { console.warn('[i18n] could not load', s.src); code = 'en'; apply(); resolve(); };
        document.head.appendChild(s);
      });
    },
  };
})();

// Short helper used everywhere.
window.t = function (path, vars) { return FS.i18n.t(path, vars); };
