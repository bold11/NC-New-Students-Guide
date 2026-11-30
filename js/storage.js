/* Saves the student's answers and progress on this phone only (localStorage).
   Nothing is ever sent anywhere. If storage is blocked (some private modes),
   the site still works and simply forgets everything when the page closes. */
window.FS = window.FS || {};

FS.store = (function () {
  var KEY = FS.config.storageKey;
  var data = null;

  function load() {
    if (data) return data;
    try {
      data = JSON.parse(window.localStorage.getItem(KEY)) || {};
    } catch (e) {
      data = {};
    }
    if (typeof data !== 'object' || Array.isArray(data)) data = {};
    if (!data.done || typeof data.done !== 'object') data.done = {};
    return data;
  }

  function save() {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(data));
    } catch (e) {
      /* storage full or blocked: keep working in memory */
    }
  }

  return {
    // { lang: 'en', type: 'domestic' | 'international', campus: 'welland' | 'notl' }
    profile: function () {
      var p = load().profile;
      // Only accept known values, so an old or edited profile sends the student back to setup instead of breaking a page.
      var okType = p && (p.type === 'domestic' || p.type === 'international');
      var okCampus = p && FS.campuses && Object.prototype.hasOwnProperty.call(FS.campuses, p.campus);
      return okType && okCampus ? p : null;
    },
    setProfile: function (changes) {
      var d = load();
      d.profile = Object.assign({}, d.profile || {}, changes);
      save();
    },
    lang: function () {
      var d = load();
      return (d.profile && d.profile.lang) || d.lang || null;
    },
    setLang: function (code) {
      var d = load();
      d.lang = code;
      if (d.profile) d.profile.lang = code;
      save();
    },

    isDone: function (id) { return !!load().done[id]; },
    setDone: function (id, isDone) {
      var d = load();
      if (isDone) d.done[id] = new Date().toISOString().slice(0, 10);
      else delete d.done[id];
      save();
    },

    get: function (key, fallback) {
      var v = load()[key];
      return v === undefined ? fallback : v;
    },
    set: function (key, value) {
      load()[key] = value;
      save();
    },

    resetProgress: function () {
      load().done = {};
      save();
    },
    clearAll: function () {
      data = { done: {} };
      try { window.localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
    },
  };
})();
