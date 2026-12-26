/* Buses. Reads Niagara Transit's timetable (data/transit/, rebuilt every week by
   tools/build-transit.mjs) and, when FS.config.liveBusUrl is set, live bus positions and
   arrival times from the relay (relay/worker.js). Times always use Niagara's clock
   (America/Toronto), even on a phone that is still set to the student's home time zone. */
window.FS = window.FS || {};

FS.transit = (function () {
  var BASE = 'data/transit/';
  var TZ = 'America/Toronto';
  var LIVE_EVERY = 20000;

  var data = null, loadingIndex = null, routeFiles = {};
  var live = null, liveAt = 0, liveState = 'off', liveLoading = null;

  function getJSON(url, opts) {
    return fetch(url, opts).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  }

  // Lower case, no accents, single spaces: "Église St." and "eglise st" match.
  function fold(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, ' ').trim();
  }

  // ---------- timetable ----------
  function index() {
    if (data) return Promise.resolve(data);
    if (loadingIndex) return loadingIndex;
    loadingIndex = getJSON(BASE + 'index.json').then(function (raw) {
      // Usually one timetable; two when Niagara Transit has already published the next one (tools/build-transit.mjs).
      var feeds = raw.feeds || [{ version: raw.version, from: raw.from, to: raw.to, services: raw.services }];
      var d = { feeds: feeds, from: feeds[0].from, to: feeds[feeds.length - 1].to, routes: {}, routeList: [], stops: {}, stopList: [] };
      raw.routes.forEach(function (r) {
        var o = { id: r[0], short: r[1], name: r[2], color: r[3], key: fold(r[1] + ' ' + r[2]) };
        d.routes[o.id] = o;
        d.routeList.push(o);
      });
      raw.stops.forEach(function (s) {
        var o = { id: s[0], code: s[1], name: s[2], lat: s[3], lon: s[4], routes: s[5], key: fold(s[2]) };
        d.stops[o.id] = o;
        d.stopList.push(o);
      });
      data = d;
      return d;
    }).catch(function (e) { loadingIndex = null; throw e; });
    return loadingIndex;
  }

  // The timetable for a day: the newest one that has started by then.
  // shortcut: chosen by today's date, so on a new timetable's first night the old one's after-midnight trips are missed; fine for one night.
  function feedFor(d, ymd) {
    for (var i = d.feeds.length - 1; i > 0; i--) if (ymd >= d.feeds[i].from) return d.feeds[i];
    return d.feeds[0];
  }

  // One route's stop patterns and trips, from today's timetable. Trip times become seconds after the start of the service day.
  function route(id) {
    return index().then(function (d) {
      var feed = feedFor(d, parts(new Date()).ymd);
      var key = feed.version + '/r-' + encodeURIComponent(id) + '.json';
      if (!routeFiles[key]) routeFiles[key] = getJSON(BASE + key).then(function (r) { return readRoute(r, feed); })
        .catch(function (e) { delete routeFiles[key]; throw e; });
      return routeFiles[key];
    });
  }

  function readRoute(r, feed) {
    r.services = feed.services;
    r.byTrip = {};
    r.patterns.forEach(function (p) {
      p.trips = p.trips.map(function (raw) {
        var times = [raw[2]];
        for (var i = 3; i < raw.length; i++) times.push(times[times.length - 1] + raw[i]);
        var trip = { id: raw[0], service: raw[1], times: times, pattern: p };
        r.byTrip[trip.id] = trip;
        return trip;
      });
    });
    return r;
  }

  // ---------- Niagara's clock ----------
  var partsFmt = null;
  function parts(date) {
    partsFmt = partsFmt || new Intl.DateTimeFormat('en-CA', {
      timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
    });
    var o = {};
    partsFmt.formatToParts(date).forEach(function (p) { o[p.type] = p.value; });
    return { ymd: o.year + o.month + o.day, y: +o.year, m: +o.month, d: +o.day, h: +o.hour % 24, mi: +o.minute, s: +o.second };
  }

  function ymdDate(ymd, add) {
    return new Date(Date.UTC(+ymd.slice(0, 4), +ymd.slice(4, 6) - 1, +ymd.slice(6, 8) + (add || 0), 12));
  }
  function addDays(ymd, n) { return ymdDate(ymd, n).toISOString().slice(0, 10).replace(/-/g, ''); }

  // Unix time of "noon minus 12 hours" on a service day: the zero point of timetable times.
  var zeroCache = {};
  function dayZero(ymd) {
    if (zeroCache[ymd]) return zeroCache[ymd];
    var noon = ymdDate(ymd).getTime();
    var p = parts(new Date(noon));
    var offset = Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi, p.s) - noon;
    return (zeroCache[ymd] = (noon - offset) / 1000 - 12 * 3600);
  }

  function runs(services, serviceId, ymd) {
    var s = services[serviceId];
    if (!s) return false;
    if (s.remove.indexOf(ymd) !== -1) return false;
    if (s.add.indexOf(ymd) !== -1) return true;
    var weekday = (ymdDate(ymd).getUTCDay() + 6) % 7; // Monday = 0
    return s.days.charAt(weekday) === '1' && (!s.from || ymd >= s.from) && (!s.to || ymd <= s.to);
  }

  function nowSecs() { return Date.now() / 1000; }

  // Is today outside the dates the timetable covers?
  function outdated() {
    if (!data || !data.to) return false;
    return parts(new Date()).ymd > data.to;
  }

  // ---------- live ----------
  function liveUrl() {
    // ?live=<url> is only for testing on your own computer.
    var local = /^(127\.0\.0\.1|localhost)$/.test(location.hostname);
    var q = local && location.search.match(/[?&]live=([^&]+)/);
    return q ? decodeURIComponent(q[1]) : (FS.config.liveBusUrl || '');
  }

  function refreshLive() {
    if (!liveUrl()) { liveState = 'off'; return Promise.resolve(null); }
    if (live && Date.now() - liveAt < LIVE_EVERY - 2000) return Promise.resolve(live);
    if (liveLoading) return liveLoading;
    liveLoading = getJSON(liveUrl(), { cache: 'no-store' }).then(function (j) {
      if (!j || !j.u || !j.v) throw new Error('bad data');
      live = j;
      liveAt = Date.now();
      liveState = 'ok';
      return live;
    }).catch(function () {
      liveState = 'failed';
      if (Date.now() - liveAt > 120000) live = null; // older than 2 minutes: don't show it as live
      return live;
    }).then(function (x) { liveLoading = null; return x; });
    return liveLoading;
  }

  // Predicted time (unix) for a trip at a stop. undefined: no live data for this trip.
  // null: the trip is live but this stop isn't ahead of the bus any more (it has passed).
  function predicted(tripId, stopId, sched) {
    var u = live && live.u[tripId];
    if (!u) return undefined;
    var best = null;
    for (var i = 0; i < u.length; i += 2) {
      if (u[i] !== stopId) continue;
      var t = live.t + u[i + 1];
      if (best === null || Math.abs(t - sched) < Math.abs(best - sched)) best = t;
    }
    return best;
  }

  // Adds .time (live if known), .delay (seconds, + is late) and .live to a departure.
  function applyLive(x) {
    x.time = x.sched;
    x.delay = null;
    x.live = false;
    x.gone = false;
    var p = predicted(x.trip, x.stop, x.sched);
    if (p === undefined) return x;
    if (p === null) {
      // Live, but this stop isn't in its upcoming list: the bus has passed (if it was due soon).
      if (x.sched < nowSecs() + 1800) x.gone = true;
      return x;
    }
    if (Math.abs(p - x.sched) > 3 * 3600) return x; // the same trip on another day
    x.time = p;
    x.delay = p - x.sched;
    x.live = true;
    return x;
  }

  // 'onTime' | 'late' | 'early' | 'scheduled', with minutes.
  function status(x) {
    if (!x.live) return { key: 'scheduled', min: 0 };
    if (x.delay >= 90) return { key: 'late', min: Math.round(x.delay / 60) };
    if (x.delay <= -60) return { key: 'early', min: Math.round(-x.delay / 60) };
    return { key: 'onTime', min: 0 };
  }

  // Next departures from any of the given stops, soonest first.
  // opts: limit, horizon (seconds ahead), routes (ids to include), dir (0/1), perRoute (max per route + destination)
  function departures(stopIds, opts) {
    opts = opts || {};
    var limit = opts.limit || 8, horizon = opts.horizon || 4 * 3600;
    return index().then(function (d) {
      var ids = {};
      stopIds.forEach(function (sid) {
        var s = d.stops[sid];
        if (s) s.routes.forEach(function (r) { if (!opts.routes || opts.routes.indexOf(r) !== -1) ids[r] = 1; });
      });
      return Promise.all(Object.keys(ids).map(route));
    }).then(function (files) {
      var now = nowSecs(), today = parts(new Date()).ymd;
      var days = [addDays(today, -1), today, addDays(today, 1)];
      var list = [];
      files.forEach(function (r) {
        r.patterns.forEach(function (p) {
          if (opts.dir != null && p.dir !== opts.dir) return;
          // The last stop of a pattern is where the bus ends, so there is no departure from it.
          for (var k = 0; k < p.stops.length - 1; k++) {
            if (stopIds.indexOf(p.stops[k]) === -1) continue;
            for (var j = 0; j < p.trips.length; j++) {
              var tr = p.trips[j];
              for (var di = 0; di < days.length; di++) {
                var t = dayZero(days[di]) + tr.times[k];
                if (t < now - 1800 || t > now + horizon) continue;
                if (!runs(r.services, tr.service, days[di])) continue;
                list.push(applyLive({ route: r.id, pattern: p, trip: tr.id, stop: p.stops[k], sched: t }));
              }
            }
          }
        });
      });
      list = list.filter(function (x) { return !x.gone && x.time >= now - 30; });
      list.sort(function (a, b) { return a.time - b.time; });
      if (opts.perRoute) {
        var seen = {};
        list = list.filter(function (x) {
          var k = x.route + '|' + x.pattern.head;
          seen[k] = (seen[k] || 0) + 1;
          return seen[k] <= opts.perRoute;
        });
      }
      return list.slice(0, limit);
    });
  }

  // Live buses on the given routes: where they are, where they go, and how late they are.
  function buses(routeIds) {
    if (!live) return Promise.resolve([]);
    var list = live.v.filter(function (v) { return routeIds.indexOf(v[1]) !== -1; });
    return Promise.all(routeIds.map(route)).then(function (files) {
      var now = nowSecs(), today = parts(new Date()).ymd;
      return list.map(function (v) {
        var r = files[routeIds.indexOf(v[1])];
        var trip = r && r.byTrip[v[2]];
        var bus = { id: v[0], route: v[1], trip: v[2], lat: v[3], lon: v[4], bearing: v[5], age: v[6], pattern: trip ? trip.pattern : null, next: null, inSecs: null, delay: null };
        var u = live.u[v[2]];
        if (trip && u) {
          // The next stop ahead of the bus, and its delay there.
          for (var i = 0; i < u.length; i += 2) {
            var t = live.t + u[i + 1];
            if (t < now - 20) continue;
            var k = trip.pattern.stops.indexOf(u[i]);
            if (k === -1) continue;
            bus.next = u[i];
            bus.nextIndex = k;
            bus.inSecs = Math.max(0, t - now);
            var best = null;
            [addDays(today, -1), today].forEach(function (ymd) {
              var s = dayZero(ymd) + trip.times[k];
              if (best === null || Math.abs(t - s) < Math.abs(t - best)) best = s;
            });
            bus.delay = t - best;
            bus.live = true;
            break;
          }
        }
        return bus;
      });
    });
  }

  function alerts(routeIds) {
    if (!live || !live.a) return [];
    return live.a.filter(function (a) {
      return !a[2].length || !routeIds || a[2].some(function (r) { return routeIds.indexOf(r) !== -1; });
    }).map(function (a) { return { head: a[0], body: a[1] }; });
  }

  // Keeps part of a page fresh: calls update() now and every 20 seconds while el is on the
  // page and the page is visible. It stops by itself when the student leaves the page.
  function watch(el, update) {
    var timer = null;
    function tick() {
      if (!el.isConnected) { stop(); return; }
      if (document.visibilityState === 'hidden') return;
      refreshLive().then(function () { if (el.isConnected) update(); });
    }
    function onVisible() { if (document.visibilityState === 'visible') tick(); }
    function stop() {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    }
    document.addEventListener('visibilitychange', onVisible);
    timer = setInterval(tick, LIVE_EVERY);
    tick();
    return stop;
  }

  // ---------- search ----------
  function search(q) {
    return index().then(function (d) {
      var f = fold(q);
      if (!f) return { routes: [], stops: [] };
      var words = f.split(' ');
      var hasAll = function (key) { return words.every(function (w) { return (' ' + key).indexOf(' ' + w) !== -1; }); };
      var routes = d.routeList.filter(function (r) {
        return r.short.toLowerCase() === f || (/^\d+$/.test(f) && r.short.indexOf(f) === 0) || hasAll(r.key);
      });
      var stops = d.stopList.filter(function (s) { return s.code.toLowerCase() === f || hasAll(s.key); });
      stops.sort(function (a, b) {
        var ac = a.code.toLowerCase() === f ? 0 : 1, bc = b.code.toLowerCase() === f ? 0 : 1;
        return ac - bc || a.name.localeCompare(b.name);
      });
      return { routes: routes.slice(0, 6), stops: stops.slice(0, 12) };
    });
  }

  // Stops within radius metres of a point, nearest first.
  function nearby(lat, lon, radius) {
    return index().then(function (d) {
      var kx = 111320 * Math.cos(lat * Math.PI / 180);
      return d.stopList.map(function (s) {
        return { stop: s, m: Math.hypot((s.lat - lat) * 110540, (s.lon - lon) * kx) };
      }).filter(function (x) { return x.m <= radius; }).sort(function (a, b) { return a.m - b.m; }).map(function (x) { return x.stop; });
    });
  }

  // ---------- small helpers for pages ----------
  function clock(unix) {
    try {
      return new Intl.DateTimeFormat(FS.i18n.info().htmlLang, { timeZone: TZ, hour: 'numeric', minute: '2-digit' }).format(new Date(unix * 1000));
    } catch (e) {
      var p = parts(new Date(unix * 1000));
      return p.h + ':' + String(p.mi).padStart(2, '0');
    }
  }

  function decodeLine(str) {
    var pts = [], i = 0, lat = 0, lon = 0;
    while (i < str.length) {
      for (var k = 0; k < 2; k++) {
        var b, shift = 0, result = 0;
        do { b = str.charCodeAt(i++) - 63; result |= (b & 0x1f) << shift; shift += 5; } while (b >= 0x20);
        var v = result & 1 ? ~(result >> 1) : result >> 1;
        if (k === 0) lat += v; else lon += v;
      }
      pts.push([lat / 1e5, lon / 1e5]);
    }
    return pts;
  }

  function ymdIso(ymd) { return ymd ? ymd.slice(0, 4) + '-' + ymd.slice(4, 6) + '-' + ymd.slice(6, 8) : ''; }

  return {
    index: index,
    route: route,
    departures: departures,
    buses: buses,
    alerts: alerts,
    search: search,
    nearby: nearby,
    watch: watch,
    status: status,
    clock: clock,
    decodeLine: decodeLine,
    outdated: outdated,
    ymdIso: ymdIso,
    now: nowSecs,
    liveState: function () { return liveUrl() ? liveState : 'off'; },
    liveTime: function () { return live ? live.t : 0; },
  };
})();
