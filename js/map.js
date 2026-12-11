/* Maps. Nothing loads until the student taps "Show map" (or turns on "Show maps automatically"),
   so the site stays light, private and offline-friendly. Uses Leaflet (vendor/leaflet, BSD-2-Clause)
   and OpenStreetMap tiles (© OpenStreetMap contributors). Every pin is also in a text list. */
window.FS = window.FS || {};

FS.map = (function () {
  var loading = null;
  var registry = {};   // key -> { places, campus, onShow(map, L) }
  var shown = {};      // keys the student opened this session (re-open after a re-draw)
  var TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

  function esc(s) { return FS.ui.esc(s); }

  function load() {
    if (window.L) return Promise.resolve(window.L);
    if (loading) return loading;
    loading = new Promise(function (resolve, reject) {
      var css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = 'vendor/leaflet/leaflet.css';
      document.head.appendChild(css);
      var s = document.createElement('script');
      s.src = 'vendor/leaflet/leaflet.js';
      s.onload = function () { resolve(window.L); };
      s.onerror = function () { loading = null; reject(new Error('map library')); };
      document.head.appendChild(s);
    });
    return loading;
  }

  function pin(L, type) {
    var t = FS.placeTypes[type] || FS.placeTypes.campus;
    var size = type === 'campus' ? 40 : 32;
    return L.divIcon({
      className: 'pin pin--' + t.color + (type === 'campus' ? ' pin--campus' : ''),
      html: FS.ui.icon(t.icon),
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
      popupAnchor: [0, -size / 2],
    });
  }

  function popup(p) {
    return '<div class="popup"><strong>' + esc(p.name) + '</strong>' +
      (p.address ? '<span>' + esc(p.address) + '</span>' : '') +
      '<span class="popup__links"><a href="' + esc(FS.directionsUrl(p.lat, p.lon)) + '" target="_blank" rel="noopener">' + esc(t('map.directions')) + '</a>' +
      (p.url ? ' · <a href="' + esc(p.url) + '" target="_blank" rel="noopener">' + esc(t('map.official')) + '</a>' : '') +
      '</span></div>';
  }

  function render(canvas, data) {
    return load().then(function (L) {
      canvas.innerHTML = '';
      var map = L.map(canvas, { scrollWheelZoom: false, zoomControl: true, attributionControl: true });
      map.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
      L.tileLayer(TILES, {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
      }).addTo(map);
      var bounds = [];
      // Narrow popups that pan clear of the zoom buttons in the top-left corner.
      var popupOpts = { maxWidth: 230, autoPanPaddingTopLeft: L.point(64, 12), autoPanPaddingBottomRight: L.point(12, 28) };
      if (data.campus) {
        L.marker([data.campus.lat, data.campus.lon], { icon: pin(L, 'campus'), title: data.campus.name, alt: data.campus.name, zIndexOffset: 1000 })
          .bindPopup(popup(data.campus), popupOpts).addTo(map);
        bounds.push([data.campus.lat, data.campus.lon]);
      }
      data.places.forEach(function (p) {
        L.marker([p.lat, p.lon], { icon: pin(L, p.type), title: p.name, alt: p.name }).bindPopup(popup(p), popupOpts).addTo(map);
        bounds.push([p.lat, p.lon]);
      });
      if (bounds.length > 1) map.fitBounds(bounds, { padding: [30, 30], maxZoom: 15 });
      else if (bounds.length) map.setView(bounds[0], 14);
      // Pages can draw more once the map exists (bus routes and live buses, js/views/bus.js).
      if (data.onShow) data.onShow(map, L);
      setTimeout(function () { map.invalidateSize(); }, 50);
      return map;
    });
  }

  function show(box) {
    var key = box.getAttribute('data-map');
    var data = registry[key];
    if (!data) return;
    if (navigator.onLine === false) { box.classList.add('is-offline'); return; }
    box.classList.add('is-loading');
    render(box.querySelector('.mapbox__canvas'), data).then(function () {
      box.classList.remove('is-loading');
      box.classList.add('is-shown');
      shown[key] = true;
    }).catch(function () {
      box.classList.remove('is-loading');
      box.classList.add('is-failed');
    });
  }

  return {
    register: function (key, data) { registry[key] = data; },
    // Call from a view's mount(): wires up every map box on the page.
    mount: function (root) {
      root.querySelectorAll('[data-map]').forEach(function (box) {
        var key = box.getAttribute('data-map');
        if (FS.store.get('autoMaps', false) || shown[key]) { show(box); return; }
        var btn = box.querySelector('.mapbox__show');
        if (btn) btn.addEventListener('click', function () { show(box); });
      });
    },
  };
})();
