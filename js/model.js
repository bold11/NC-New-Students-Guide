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
};
