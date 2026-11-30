/* Checklist logic: which steps are for this student, what is done, what comes next. */
window.FS = window.FS || {};

FS.model = {
  forMe: function (step, profile) {
    return step.label === 'all' || step.label === profile.type;
  },

  showAll: function () {
    return !!FS.store.get('showAll', false);
  },

  // Steps for this student, in checklist order.
  mine: function (profile) {
    var self = this;
    return FS.steps.filter(function (s) { return self.forMe(s, profile); });
  },

  // Steps to show (mine, or everything when "show all" is on).
  visible: function (profile, showAll) {
    return showAll ? FS.steps.slice() : this.mine(profile);
  },

  byId: function (id) {
    for (var i = 0; i < FS.steps.length; i++) if (FS.steps[i].id === id) return FS.steps[i];
    return null;
  },

  progress: function (profile, phase) {
    var list = this.mine(profile).filter(function (s) { return !phase || s.phase === phase; });
    var done = list.filter(function (s) { return FS.store.isDone(s.id); }).length;
    return { done: done, total: list.length };
  },

  // The first unfinished steps, in order.
  upcoming: function (profile, count) {
    return this.mine(profile).filter(function (s) { return !FS.store.isDone(s.id); }).slice(0, count || 1);
  },

  // The next unfinished step after this one (wrapping to earlier unfinished steps).
  nextAfter: function (id, profile) {
    var list = this.mine(profile);
    var i = list.map(function (s) { return s.id; }).indexOf(id);
    var after = list.slice(i + 1).concat(list.slice(0, Math.max(i, 0)));
    for (var k = 0; k < after.length; k++) if (!FS.store.isDone(after[k].id) && after[k].id !== id) return after[k];
    return null;
  },

  // Position (1-based) of a step on the student's own line.
  stopNumber: function (id, profile) {
    return this.mine(profile).map(function (s) { return s.id; }).indexOf(id) + 1;
  },

  // Official links for a step, without the ones meant only for the other group.
  links: function (step, profile, showAll) {
    return (step.links || [])
      .map(function (l) { return typeof l === 'string' ? { id: l } : l; })
      .filter(function (l) { return FS.links[l.id] && (!l.for || showAll || l.for === profile.type); });
  },

  linkUrl: function (id) {
    var link = FS.links[id];
    if (!link) return '#';
    return FS.i18n.code() === 'fr' && link.urlFr ? link.urlFr : link.url;
  },

  lastChecked: function (step) {
    return (step && step.lastChecked) || FS.config.contentReviewed;
  },

  campusAddress: function (profile) {
    return FS.campuses[profile.campus].address;
  },

  /* ---------- "About you" (all optional; validated every time it is read) ---------- */
  about: function (profile) {
    var p = profile || {};
    var homes = (FS.mapData && FS.mapData.homeCities) || [];
    var home = null;
    for (var i = 0; i < homes.length; i++) if (homes[i].id === p.home) home = homes[i];
    var start = typeof p.start === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(p.start) && !isNaN(new Date(p.start + 'T12:00:00').getTime()) ? p.start : '';
    return {
      name: typeof p.name === 'string' ? p.name.trim().slice(0, 40) : '',
      home: home,
      start: start,
      age: p.age === 'under18' || p.age === 'adult' ? p.age : '',
      country: typeof p.country === 'string' ? p.country.trim().slice(0, 56) : '',
    };
  },

  // Whole days from today until an ISO date (negative if it has passed).
  daysUntil: function (iso) {
    var d = new Date(iso + 'T00:00:00');
    var now = new Date();
    now.setHours(0, 0, 0, 0);
    return Math.round((d.getTime() - now.getTime()) / 86400000);
  },

  /* ---------- Places for the maps ---------- */
  km: function (a, b) {
    var R = 6371, rad = function (x) { return (x * Math.PI) / 180; };
    var h = Math.pow(Math.sin(rad(b.lat - a.lat) / 2), 2) +
      Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.pow(Math.sin(rad(b.lon - a.lon) / 2), 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  },

  // Distances are measured from where the student lives (if they said), otherwise from their campus.
  origin: function (profile) {
    var a = this.about(profile);
    if (a.home) return { lat: a.home.lat, lon: a.home.lon, name: a.home.name };
    var c = FS.mapData && FS.mapData.campuses[profile.campus];
    return c ? { lat: c.lat, lon: c.lon, name: FS.ui.campusName(profile) } : null;
  },

  campusPin: function (profile) {
    var c = FS.mapData && FS.mapData.campuses[profile.campus];
    return c ? { type: 'campus', name: FS.ui.campusName(profile), address: this.campusAddress(profile), lat: c.lat, lon: c.lon } : null;
  },

  // Nearest places of the given types, each with .km from the origin.
  places: function (types, profile, perType) {
    if (!FS.mapData) return [];
    var origin = this.origin(profile);
    var self = this;
    var pool = FS.mapData.offices.concat(FS.mapData.places[profile.campus] || []);
    var out = [];
    types.forEach(function (type) {
      var list = pool.filter(function (p) { return p.type === type; }).map(function (p) {
        return Object.assign({}, p, { km: origin ? self.km(origin, p) : null });
      });
      list.sort(function (a, b) { return (a.km || 0) - (b.km || 0); });
      out = out.concat(list.slice(0, perType || 6));
    });
    return out;
  },
};
