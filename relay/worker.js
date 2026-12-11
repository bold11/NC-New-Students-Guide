/* Live bus relay for First Steps Niagara (a Cloudflare Worker, free plan).

   Niagara Transit publishes live bus data (GTFS-Realtime) only over plain http and without
   permission for other websites to read it, so a browser on the https site can't fetch it.
   This relay fetches it, turns the three feeds into one small JSON file, keeps it for 15 seconds
   (so every student shares the same copy), and sends it over https.

   GET /live  ->  {
     t: feed time (unix seconds),
     v: [[vehicle id, route id, trip id, lat, lon, bearing, seconds since its last position], ...],
     u: { tripId: [stopId, seconds after t, stopId, seconds after t, ...] },   predicted times
     a: [[headline, details, [route ids]], ...]                               service alerts
   }
   Nothing about students is stored or logged. */

const FEED = 'http://whereis.yourbus.com/gtfsrt/';
const KEEP_SECONDS = 15;
const ALLOWED = [/^https:\/\/bold11\.github\.io$/, /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/];

// ---------- a small reader for the protobuf format GTFS-Realtime uses ----------
// Field numbers come from the GTFS-Realtime spec (gtfs-realtime.proto, Apache 2.0).
function read(buf, start, end, each) {
  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  let p = start;
  const varint = () => {
    let lo = 0, hi = 0, shift = 0, b;
    do {
      b = buf[p++];
      if (shift < 28) lo |= (b & 0x7f) << shift;
      else if (shift === 28) { lo |= (b & 0x0f) << 28; hi |= (b & 0x70) >> 4; }
      else hi |= (b & 0x7f) << (shift - 32);
      shift += 7;
    } while (b & 0x80);
    lo >>>= 0; hi >>>= 0;
    // Negative numbers (a bus running early) arrive as 64-bit two's complement.
    if (hi & 0x80000000) return -((~hi >>> 0) * 4294967296 + (~lo >>> 0) + 1);
    return hi * 4294967296 + lo;
  };
  while (p < end) {
    const key = varint();
    const field = Math.floor(key / 8), type = key & 7;
    if (type === 0) each(field, varint());
    else if (type === 1) { each(field, view.getFloat64(p, true)); p += 8; }
    else if (type === 5) { each(field, view.getFloat32(p, true)); p += 4; }
    else if (type === 2) { const len = varint(); each(field, { s: p, e: p + len }); p += len; }
    else throw new Error('Unknown wire type ' + type);
  }
}
const text = (buf, r) => new TextDecoder().decode(buf.subarray(r.s, r.e));

function trip(buf, r) {
  const t = {};
  read(buf, r.s, r.e, (f, v) => { if (f === 1) t.trip = text(buf, v); else if (f === 5) t.route = text(buf, v); });
  return t;
}

function translated(buf, r) {
  let out = '', en = '';
  read(buf, r.s, r.e, (f, v) => {
    if (f !== 1) return;
    let s = '', lang = '';
    read(buf, v.s, v.e, (g, w) => { if (g === 1) s = text(buf, w); else if (g === 2) lang = text(buf, w); });
    if (!out) out = s;
    if (!lang || /^en/i.test(lang)) en = en || s;
  });
  return en || out;
}

// Calls fn(fieldNumber, range) for each entity, and returns the header timestamp.
function entities(buf, fn) {
  let ts = 0;
  read(buf, 0, buf.length, (f, r) => {
    if (f === 1) read(buf, r.s, r.e, (g, v) => { if (g === 3) ts = v; });
    else if (f === 2) read(buf, r.s, r.e, (g, v) => { if (g >= 3 && g <= 5 && typeof v === 'object') fn(g, v); });
  });
  return ts;
}

export function buildLive(vehiclesBuf, tripsBuf, alertsBuf) {
  const out = { t: 0, v: [], u: {}, a: [] };
  const now = Math.floor(Date.now() / 1000);

  out.t = entities(tripsBuf, (kind, r) => {
    if (kind !== 3) return;
    let id = '';
    const list = [];
    read(tripsBuf, r.s, r.e, (f, v) => {
      if (f === 1) id = trip(tripsBuf, v).trip;
      else if (f === 2) {
        let stop = '', time = 0, arr = 0;
        read(tripsBuf, v.s, v.e, (g, w) => {
          if (g === 4) stop = text(tripsBuf, w);
          else if (g === 2 || g === 3) read(tripsBuf, w.s, w.e, (h, x) => { if (h === 2) { if (g === 2) arr = x; else time = x; } });
        });
        if (stop && (time || arr)) list.push(stop, time || arr);
      }
    });
    if (id && list.length) out.u[id] = list;
  }) || now;
  for (const id in out.u) { const l = out.u[id]; for (let i = 1; i < l.length; i += 2) l[i] -= out.t; }

  entities(vehiclesBuf, (kind, r) => {
    if (kind !== 4) return;
    let t = {}, lat = 0, lon = 0, bearing = 0, ts = 0, id = '';
    read(vehiclesBuf, r.s, r.e, (f, v) => {
      if (f === 1) t = trip(vehiclesBuf, v);
      else if (f === 2) read(vehiclesBuf, v.s, v.e, (g, w) => { if (g === 1) lat = w; else if (g === 2) lon = w; else if (g === 3) bearing = w; });
      else if (f === 5) ts = v;
      else if (f === 8) read(vehiclesBuf, v.s, v.e, (g, w) => { if (g === 1) id = text(vehiclesBuf, w); });
    });
    // Skip buses that aren't on a trip or haven't reported for 5 minutes.
    if (!t.trip || !lat || (ts && out.t - ts > 300)) return;
    out.v.push([id, t.route || '', t.trip, Math.round(lat * 1e5) / 1e5, Math.round(lon * 1e5) / 1e5, Math.round(bearing), ts ? Math.max(0, out.t - ts) : 0]);
  });

  entities(alertsBuf, (kind, r) => {
    if (kind !== 5) return;
    let head = '', body = '';
    const routes = [];
    read(alertsBuf, r.s, r.e, (f, v) => {
      if (f === 5) read(alertsBuf, v.s, v.e, (g, w) => { if (g === 2) routes.push(text(alertsBuf, w)); });
      else if (f === 10) head = translated(alertsBuf, v);
      else if (f === 11) body = translated(alertsBuf, v);
    });
    if (head || body) out.a.push([head, body, routes]);
  });
  return out;
}

// ---------- the Worker ----------
async function feed(name) {
  const res = await fetch(FEED + name, { cf: { cacheTtl: 0 } });
  if (!res.ok) throw new Error(name + ' ' + res.status);
  return new Uint8Array(await res.arrayBuffer());
}

function headers(origin, extra) {
  const h = new Headers(extra);
  if (origin && ALLOWED.some((re) => re.test(origin))) {
    h.set('Access-Control-Allow-Origin', origin);
    h.set('Vary', 'Origin');
  }
  return h;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin');
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: headers(origin, { 'Access-Control-Allow-Methods': 'GET' }) });
    if (url.pathname !== '/live') return new Response('First Steps Niagara live bus relay. Use /live.', { status: 404, headers: headers(origin) });

    const cache = typeof caches !== 'undefined' ? caches.default : null;
    const key = new Request(url.origin + '/live');
    let body = null;
    if (cache) {
      const hit = await cache.match(key);
      if (hit) body = await hit.text();
    }
    if (!body) {
      try {
        const [v, t, a] = await Promise.all([feed('vehicles'), feed('trips'), feed('alerts')]);
        body = JSON.stringify(buildLive(v, t, a));
      } catch (e) {
        return new Response(JSON.stringify({ error: 'Live data is not available right now.' }), { status: 502, headers: headers(origin, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }) });
      }
      if (cache) {
        const stored = new Response(body, { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'max-age=' + KEEP_SECONDS } });
        const save = cache.put(key, stored);
        if (ctx && ctx.waitUntil) ctx.waitUntil(save);
      }
    }
    return new Response(body, { headers: headers(origin, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=10' }) });
  },
};
