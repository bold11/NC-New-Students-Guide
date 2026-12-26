/* Buses: #/bus (all routes + search), #/bus/route/<ids> (one route, its buses and stops),
   #/bus/stop/<id> (next buses at a stop). FS.busUI also draws the "Next buses" block on Get around.
   The timetable loads after the page appears, then live times refresh every 20 seconds. */
window.FS = window.FS || {};
FS.views = FS.views || {};

FS.busUI = (function () {
  var esc = function (s) { return FS.ui.esc(s); };
  var tr = FS.transit;

  function routeNo(short) {
    return '<span class="route-no"><span class="sr-only">' + esc(t('bus.routeNo', { n: '' })) + ' </span>' + esc(short) + '</span>';
  }

  // "4 min", "Now" or "3:42 PM"
  function when(unix) {
    var s = unix - tr.now();
    if (s < 60) return t('bus.now');
    if (s < 3600) return t('bus.min', { n: Math.floor(s / 60) });
    return tr.clock(unix);
  }

  function statusHtml(x) {
    var st = tr.status(x);
    if (st.key === 'scheduled') return '<span class="dep__status">' + esc(tr.clock(x.sched)) + '</span>';
    return '<span class="dep__status dep__status--' + st.key + '">' + esc(t('bus.' + st.key, { n: st.min })) + '</span>';
  }

  // Rows for a list of departures. opts.stopNames: show which stop each bus leaves from.
  function depRows(list, d, opts) {
    opts = opts || {};
    if (!list.length) return '<p class="cell-text bus-empty">' + esc(t('bus.noDeps')) + '</p>';
    return list.map(function (x) {
      var r = d.routes[x.route];
      var stop = d.stops[x.stop];
      return '<a class="row dep" href="#/bus/route/' + esc(x.route) + '">' +
        routeNo(r ? r.short : x.route) +
        '<span class="row__text"><span class="row__title">' + esc(x.pattern.head || (r && r.name)) + '</span>' +
          (opts.stopNames && stop ? '<span class="row__sub">' + esc(stop.name) + '</span>' : '') +
        '</span>' +
        '<span class="dep__when"><span class="dep__time">' + esc(when(x.time)) + '</span>' + statusHtml(x) + '</span>' +
      '</a>';
    }).join('');
  }

  function routeRow(r) {
    return FS.ui.row({ href: '#/bus/route/' + r.id, lead: routeNo(r.short), title: r.name });
  }

  function stopRow(s, d) {
    var nums = s.routes.map(function (id) { return d.routes[id] ? d.routes[id].short : id; });
    return FS.ui.row({
      href: '#/bus/stop/' + s.id,
      tile: ['mapPin', 'gray'],
      title: s.name,
      sub: t('bus.stopCode', { code: s.code }) + ' · ' + nums.slice(0, 6).join(', ') + (nums.length > 6 ? '…' : ''),
    });
  }

  function searchBox(id) {
    return '<div class="search search--bus" role="search">' +
      '<label class="search__label" for="' + id + '">' + esc(t('bus.searchLabel')) + '</label>' +
      '<div class="search__field">' + FS.ui.icon('search') +
        '<input id="' + id + '" type="search" inputmode="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + esc(t('bus.searchPh')) + '">' +
      '</div></div>';
  }

  // Shows search results in place of `normal` while the student types.
  function wireSearch(input, results, normal) {
    var seq = 0;
    function run() {
      var q = input.value.trim();
      var mine = ++seq;
      if (!q) { results.hidden = true; results.innerHTML = ''; normal.hidden = false; return; }
      Promise.all([tr.search(q), tr.index()]).then(function (res) {
        if (mine !== seq) return;
        var found = res[0], d = res[1];
        var html = '';
        if (found.routes.length) html += FS.ui.group({ header: t('bus.routes'), body: found.routes.map(routeRow).join('') });
        if (found.stops.length) html += FS.ui.group({ header: t('bus.stops'), body: found.stops.map(function (s) { return stopRow(s, d); }).join('') });
        if (!html) html = '<p class="cell-text bus-empty" role="status">' + esc(t('bus.noResults', { q: q })) + '</p>';
        results.innerHTML = html;
        results.hidden = false;
        normal.hidden = true;
      }).catch(function () {
        results.innerHTML = '<p class="cell-text bus-empty">' + esc(t('bus.failed')) + '</p>';
        results.hidden = false;
      });
    }
    var timer;
    input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(run, 120); });
    input.addEventListener('search', run);
  }

  // The small print under a list of times: live or timetable, and the timetable's dates.
  function footer(d) {
    var state = tr.liveState(), parts = [];
    if (state === 'ok') parts.push(t('bus.liveOn', { time: tr.clock(tr.liveTime()) }));
    else if (state === 'failed') parts.push(t('bus.liveFailed'));
    else parts.push(t('bus.liveOff'));
    if (tr.outdated()) parts.push(t('bus.outdated', { date: FS.ui.date(tr.ymdIso(d.to)) }));
    parts.push(t('bus.check'));
    return parts.join(' ');
  }

  function loading() { return '<p class="cell-text bus-empty" role="status">' + esc(t('bus.loading')) + '</p>'; }
  function failed() { return '<p class="cell-text bus-empty" role="alert">' + esc(t('bus.failed')) + '</p>'; }

  // Get around: search + the next buses from the campus stops.
  function campusBlock(profile) {
    return '<section class="group bus-block" aria-labelledby="bus-h">' +
      '<h2 class="group__header" id="bus-h">' + esc(t('bus.nextFrom')) + '</h2>' +
      searchBox('bus-q') +
      '<div data-bus-results hidden></div>' +
      '<div data-bus-normal>' +
        '<div class="group__body" data-deps>' + loading() + '</div>' +
        '<p class="group__footer" data-bus-foot></p>' +
        '<div class="group__body bus-more">' + FS.ui.row({ href: '#/bus', tile: ['bus', 'gray'], title: t('bus.allRoutes') }) + '</div>' +
      '</div>' +
    '</section>';
  }

  function mountCampus(root, profile) {
    var block = root.querySelector('.bus-block');
    if (!block) return;
    wireSearch(block.querySelector('#bus-q'), block.querySelector('[data-bus-results]'), block.querySelector('[data-bus-normal]'));
    var pin = FS.mapData && FS.mapData.campuses[profile.campus];
    var codes = (FS.campuses[profile.campus] || {}).busStops || [];
    var list = block.querySelector('[data-deps]'), foot = block.querySelector('[data-bus-foot]');
    if (!pin && !codes.length) { list.innerHTML = failed(); return; }
    // The college's own stops by their stop codes; if a new timetable renames them, the stops nearest the campus.
    var stopsP = tr.index().then(function (d) {
      var found = d.stopList.filter(function (s) { return codes.indexOf(s.code) !== -1; });
      return found.length || !pin ? found : tr.nearby(pin.lat, pin.lon, 250);
    });
    tr.watch(block, function () {
      Promise.all([tr.index(), stopsP]).then(function (res) {
        var d = res[0], stops = res[1].map(function (s) { return s.id; });
        return tr.departures(stops, { limit: 6, perRoute: 2 }).then(function (deps) {
          list.innerHTML = depRows(deps, d, { stopNames: stops.length > 1 });
          foot.textContent = footer(d);
        });
      }).catch(function () { list.innerHTML = failed(); });
    });
  }

  return {
    routeNo: routeNo, when: when, statusHtml: statusHtml, depRows: depRows, routeRow: routeRow, stopRow: stopRow,
    searchBox: searchBox, wireSearch: wireSearch, footer: footer, loading: loading, failed: failed,
    campusBlock: campusBlock, mountCampus: mountCampus,
  };
})();

(function () {
  var esc = function (s) { return FS.ui.esc(s); };
  var tr = FS.transit, B = FS.busUI;
  var back = function () { return { href: '#/around', label: t('nav.around') }; };
  var chosen = {}; // destination picked on each route page, kept while you move around

  // ---------- #/bus ----------
  function listView() {
    return {
      title: t('bus.title'), tab: 'around', back: back(),
      html: '<header class="large-title"><h1>' + esc(t('bus.title')) + '</h1><p class="large-title__sub">Niagara Transit</p></header>' +
        B.searchBox('bus-all-q') +
        '<div data-bus-results hidden></div>' +
        '<div data-bus-normal><section class="group"><h2 class="group__header">' + esc(t('bus.routes')) + '</h2>' +
          '<div class="group__body" data-list>' + B.loading() + '</div><p class="group__footer" data-foot></p></section></div>' +
        FS.ui.notOfficial(),
      mount: function (root) {
        B.wireSearch(root.querySelector('#bus-all-q'), root.querySelector('[data-bus-results]'), root.querySelector('[data-bus-normal]'));
        tr.index().then(function (d) {
          root.querySelector('[data-list]').innerHTML = d.routeList.map(B.routeRow).join('');
          root.querySelector('[data-foot]').textContent = t('bus.timetable', { from: FS.ui.date(tr.ymdIso(d.from)), to: FS.ui.date(tr.ymdIso(d.to)) });
        }).catch(function () { root.querySelector('[data-list]').innerHTML = B.failed(); });
      },
    };
  }

  // ---------- map helpers (route and stop pages) ----------
  function cssVar(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }

  function busIcon(L, short) {
    return L.divIcon({ className: 'bus-pin', html: '<span>' + esc(short) + '</span>', iconSize: null, iconAnchor: [18, 13] });
  }

  function drawBuses(state, list, d) {
    if (!state || !state.layer) return;
    var L = state.L;
    state.layer.clearLayers();
    list.forEach(function (b) {
      var r = d.routes[b.route];
      L.marker([b.lat, b.lon], { icon: busIcon(L, r ? r.short : b.route), title: t('bus.routeNo', { n: r ? r.short : b.route }), keyboard: false, zIndexOffset: 500 })
        .addTo(state.layer);
    });
  }

  // ---------- #/bus/route/<ids> ----------
  function routeView(param) {
    var ids = String(param || '').split(',').filter(Boolean);
    var key = ids.join(',');
    var mapKey = 'bus-route-' + key;
    var state = { map: null };

    return {
      title: t('bus.title'), tab: 'around', back: back(),
      html: '<header class="large-title bus-head" data-head><h1>' + esc(t('bus.title')) + '</h1></header>' +
        '<div data-route>' + B.loading() + '</div>' + FS.ui.notOfficial(),
      mount: function (root) {
        var holder = root.querySelector('[data-route]');
        Promise.all([tr.index()].concat(ids.map(tr.route))).then(function (res) {
          var d = res[0], files = res.slice(1);
          var routes = ids.map(function (id) { return d.routes[id]; }).filter(Boolean);
          if (!routes.length) throw new Error('not found');
          var title = routes.map(function (r) { return r.short; }).join(' / ');
          // "60 / 65" are the two directions of one line: name both ends.
          var names = routes.map(function (r) { return r.name; }).filter(function (n, i, a) { return a.indexOf(n) === i; });
          var name = names.reverse().join(' ⬌ ');
          document.title = title + ' ' + name + ' · ' + t('app.name');
          root.querySelector('[data-head]').innerHTML =
            '<h1><span class="route-no route-no--lg">' + esc(title) + '</span> ' + FS.ui.routeName(name) + '</h1>' +
            '<p class="large-title__sub" data-running></p>';

          // Destinations: the busiest pattern for each destination, most trips first.
          var dests = {};
          files.forEach(function (f) {
            f.patterns.forEach(function (p) {
              var k = f.id + '|' + p.head;
              var e = dests[k] || (dests[k] = { key: k, route: f.id, head: p.head, trips: 0, main: p });
              e.trips += p.trips.length;
              if (p.stops.length > e.main.stops.length || (p.stops.length === e.main.stops.length && p.trips.length > e.main.trips.length)) e.main = p;
            });
          });
          var options = Object.keys(dests).map(function (k) { return dests[k]; })
            .filter(function (o) { return o.main.stops.length > 2 || Object.keys(dests).length === 1; })
            .sort(function (a, b) { return b.trips - a.trips; }).slice(0, 4);
          if (!options.length) options = [dests[Object.keys(dests)[0]]];
          var pick = options.filter(function (o) { return o.key === chosen[key]; })[0] || options[0];

          var picker = '';
          if (options.length > 1) {
            var btn = function (o) {
              return '<button type="button" data-dest="' + esc(o.key) + '" aria-pressed="' + (o === pick) + '">' +
                (routes.length > 1 ? esc(d.routes[o.route].short) + ' · ' : '') + esc(o.head) + '</button>';
            };
            picker = options.length === 2
              ? '<div class="segmented bus-dest" role="group" aria-label="' + esc(t('bus.destination')) + '">' + options.map(btn).join('') + '</div>'
              : '<div class="chip-row bus-dest bus-dest--chips" role="group" aria-label="' + esc(t('bus.destination')) + '">' +
                  options.map(function (o) { return btn(o).replace('<button', '<button class="chip"'); }).join('') + '</div>';
          }

          FS.map.register(mapKey, {
            places: [],
            onShow: function (map, L) {
              var color = cssVar('--tint-fill') || '#0a5bc4';
              var ink = cssVar('--ink') || '#131b2e', page = cssVar('--page') || '#fff';
              var bounds = [];
              files.forEach(function (f) {
                f.lines.forEach(function (enc) {
                  var pts = tr.decodeLine(enc);
                  bounds = bounds.concat(pts);
                  L.polyline(pts, { color: color, weight: 4, opacity: 0.85, interactive: false }).addTo(map);
                });
              });
              pick.main.stops.forEach(function (sid) {
                var s = d.stops[sid];
                if (!s) return;
                L.circleMarker([s.lat, s.lon], { radius: 4.5, color: ink, weight: 2, fillColor: page, fillOpacity: 1 })
                  .bindTooltip(esc(s.name), { direction: 'top', offset: [0, -4] }).addTo(map);
                bounds.push([s.lat, s.lon]);
              });
              if (bounds.length) map.fitBounds(bounds, { padding: [24, 24], maxZoom: 15 });
              state.L = L;
              state.map = map;
              state.layer = L.layerGroup().addTo(map);
              if (state.lastBuses) drawBuses(state, state.lastBuses, d);
            },
          });

          holder.innerHTML =
            '<div class="callout-list" data-alerts></div>' +
            FS.ui.split('<section class="group" data-now-group hidden><h2 class="group__header">' + esc(t('bus.busesNow')) + '</h2><div class="group__body" data-now></div></section>' +
            '<section class="group" aria-labelledby="bus-map-h"><h2 class="group__header" id="bus-map-h">' + esc(t('bus.mapTitle')) + '</h2><div class="group__body">' +
              '<div class="mapbox" data-map="' + esc(mapKey) + '">' +
                '<div class="mapbox__canvas" role="region" aria-label="' + esc(t('map.mapLabel', { title: title })) + '"></div>' +
                '<button class="mapbox__show" type="button">' + FS.ui.icon('map') + '<span><strong>' + esc(t('map.show')) + '</strong><small>' + esc(t('map.note')) + '</small></span></button>' +
                '<p class="mapbox__state mapbox__state--loading">' + esc(t('map.loading')) + '</p>' +
                '<p class="mapbox__state mapbox__state--offline">' + esc(t('map.offline')) + '</p>' +
                '<p class="mapbox__state mapbox__state--failed">' + esc(t('map.failed')) + '</p>' +
              '</div></div></section>',
            '<section class="group" aria-labelledby="bus-stops-h"><h2 class="group__header" id="bus-stops-h">' + esc(t('bus.stops')) + '</h2>' +
              picker + '<ol class="ride" data-ride></ol><p class="group__footer" data-foot></p></section>');
          FS.map.mount(holder);

          holder.addEventListener('click', function (e) {
            var b = e.target.closest('[data-dest]');
            if (!b) return;
            chosen[key] = b.getAttribute('data-dest');
            FS.router.refresh({ focus: '[data-dest="' + chosen[key] + '"]' });
          });

          var ride = holder.querySelector('[data-ride]');
          var update = function () {
            var stopIds = pick.main.stops;
            return Promise.all([
              tr.departures(stopIds, { routes: [pick.route], limit: 2000, horizon: 6 * 3600 }),
              tr.buses(ids),
            ]).then(function (res) {
              var deps = res[0].filter(function (x) { return x.pattern.head === pick.head; });
              var buses = res[1];
              // Next two times at each stop
              var at = {};
              deps.forEach(function (x) { (at[x.stop] = at[x.stop] || []).length < 2 && at[x.stop].push(x); });
              var busAt = {};
              buses.forEach(function (b) {
                if (b.live && b.pattern && b.pattern.head === pick.head && b.route === pick.route) busAt[b.next] = busAt[b.next] || b;
              });
              ride.innerHTML = stopIds.map(function (sid, i) {
                var s = d.stops[sid];
                if (!s) return '';
                var last = i === stopIds.length - 1;
                var b = busAt[sid];
                var times = (at[sid] || []).map(function (x) {
                  var st = tr.status(x);
                  return esc(B.when(x.time)) + (st.key === 'late' ? ' (' + esc(t('bus.late', { n: st.min })) + ')' : '');
                });
                var sub = last ? t('bus.lastStop') : (times.length ? times.join(' · ') : t('bus.noMore'));
                return '<li class="ride__stop' + (b ? ' has-bus' : '') + (i === 0 ? ' is-first' : '') + (last ? ' is-last' : '') + '">' +
                  '<a class="row" href="#/bus/stop/' + esc(sid) + '">' +
                    '<span class="ride__mark" aria-hidden="true">' + (b ? FS.ui.icon('bus') : '') + '</span>' +
                    '<span class="row__text"><span class="row__title">' + esc(s.name) + '</span>' +
                      (b ? '<span class="ride__bus">' + esc(b.inSecs < 60 ? t('bus.arrivingNow') : t('bus.arriving', { n: Math.round(b.inSecs / 60) })) +
                        ' · ' + esc(t('bus.' + tr.status({ live: true, delay: b.delay }).key, { n: tr.status({ live: true, delay: b.delay }).min })) + '</span>' : '') +
                      '<span class="row__sub">' + esc(sub) + '</span>' +
                    '</span>' +
                  '</a></li>';
              }).join('');

              // Buses on the route now
              var running = buses.filter(function (b) { return b.live; });
              var head = root.querySelector('[data-running]');
              if (tr.liveState() === 'ok') {
                head.textContent = running.length === 0 ? t('bus.running0') : running.length === 1 ? t('bus.running1') : t('bus.runningN', { n: running.length });
              } else head.textContent = '';
              var nowGroup = holder.querySelector('[data-now-group]');
              nowGroup.hidden = !running.length;
              holder.querySelector('[data-now]').innerHTML = running.map(function (b) {
                var s = d.stops[b.next];
                var r = d.routes[b.route];
                var st = tr.status({ live: true, delay: b.delay });
                return '<a class="row dep" href="#/bus/stop/' + esc(b.next) + '">' + B.routeNo(r ? r.short : b.route) +
                  '<span class="row__text"><span class="row__title">' + esc(b.pattern ? b.pattern.head : '') + '</span>' +
                    '<span class="row__sub">' + esc(t('bus.nextStop', { stop: s ? s.name : '' })) + '</span></span>' +
                  '<span class="dep__when"><span class="dep__time">' + esc(b.inSecs < 60 ? t('bus.now') : t('bus.min', { n: Math.round(b.inSecs / 60) })) + '</span>' +
                    '<span class="dep__status dep__status--' + st.key + '">' + esc(t('bus.' + st.key, { n: st.min })) + '</span></span></a>';
              }).join('');

              holder.querySelector('[data-alerts]').innerHTML = tr.alerts(ids).map(function (a) {
                return '<p class="callout callout--warn">' + FS.ui.icon('alert') + '<span><strong>' + esc(a.head) + '</strong> ' + esc(a.body) + '</span></p>';
              }).join('');
              holder.querySelector('[data-foot]').textContent = B.footer(d);
              state.lastBuses = running;
              drawBuses(state, running, d);
            });
          };
          tr.watch(holder, update);
        }).catch(function () {
          root.querySelector('[data-head]').innerHTML = '<h1>' + esc(t('bus.routeNotFound')) + '</h1>';
          holder.innerHTML = B.failed();
        });
      },
    };
  }

  // ---------- #/bus/stop/<id> ----------
  function stopView(id) {
    var mapKey = 'bus-stop-' + id;
    var state = {};
    return {
      title: t('bus.title'), tab: 'around', back: back(),
      html: '<header class="large-title bus-head" data-head><h1>' + esc(t('bus.title')) + '</h1></header>' +
        '<div data-stop>' + B.loading() + '</div>' + FS.ui.notOfficial(),
      mount: function (root) {
        var holder = root.querySelector('[data-stop]');
        tr.index().then(function (d) {
          var s = d.stops[id];
          if (!s) throw new Error('not found');
          document.title = s.name + ' · ' + t('app.name');
          root.querySelector('[data-head]').innerHTML = '<h1>' + esc(s.name) + '</h1><p class="large-title__sub">' + esc(t('bus.stopCode', { code: s.code })) + '</p>';

          FS.map.register(mapKey, {
            places: [],
            onShow: function (map, L) {
              var color = cssVar('--tint-fill') || '#0a5bc4';
              L.circleMarker([s.lat, s.lon], { radius: 9, color: '#fff', weight: 3, fillColor: color, fillOpacity: 1 }).addTo(map);
              map.setView([s.lat, s.lon], 15);
              state.L = L;
              state.map = map;
              state.layer = L.layerGroup().addTo(map);
              if (state.lastBuses) drawBuses(state, state.lastBuses, d);
            },
          });

          holder.innerHTML =
            FS.ui.split('<section class="group"><h2 class="group__header">' + esc(t('bus.nextBuses')) + '</h2><div class="group__body" data-deps>' + B.loading() + '</div>' +
              '<p class="group__footer" data-foot></p></section>',
            FS.ui.group({ header: t('bus.routesHere'), body: s.routes.map(function (rid) { return d.routes[rid]; }).filter(Boolean).map(B.routeRow).join('') }) +
            '<section class="group"><h2 class="group__header">' + esc(t('bus.mapTitle')) + '</h2><div class="group__body">' +
              '<div class="mapbox" data-map="' + esc(mapKey) + '">' +
                '<div class="mapbox__canvas" role="region" aria-label="' + esc(t('map.mapLabel', { title: s.name })) + '"></div>' +
                '<button class="mapbox__show" type="button">' + FS.ui.icon('map') + '<span><strong>' + esc(t('map.show')) + '</strong><small>' + esc(t('map.note')) + '</small></span></button>' +
                '<p class="mapbox__state mapbox__state--loading">' + esc(t('map.loading')) + '</p>' +
                '<p class="mapbox__state mapbox__state--offline">' + esc(t('map.offline')) + '</p>' +
                '<p class="mapbox__state mapbox__state--failed">' + esc(t('map.failed')) + '</p>' +
              '</div>' +
              FS.ui.row({ href: FS.directionsUrl(s.lat, s.lon), external: true, tile: ['navigation', 'gray'], title: t('bus.directions') }) +
            '</div></section>');
          FS.map.mount(holder);

          var list = holder.querySelector('[data-deps]'), foot = holder.querySelector('[data-foot]');
          tr.watch(holder, function () {
            return Promise.all([tr.departures([id], { limit: 10, perRoute: 3 }), tr.buses(s.routes)]).then(function (res) {
              list.innerHTML = B.depRows(res[0], d);
              foot.textContent = B.footer(d);
              state.lastBuses = res[1].filter(function (b) { return b.live; });
              drawBuses(state, state.lastBuses, d);
            }).catch(function () { list.innerHTML = B.failed(); });
          });
        }).catch(function () {
          root.querySelector('[data-head]').innerHTML = '<h1>' + esc(t('bus.stopNotFound')) + '</h1>';
          holder.innerHTML = '';
        });
      },
    };
  }

  FS.views.bus = function (params) {
    if (params[0] === 'route') return routeView(params[1]);
    if (params[0] === 'stop') return stopView(params[1]);
    return listView();
  };
})();
