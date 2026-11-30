// Checks that every official link in data/links.js still opens.
// Run from the project folder:  node tools/check-links.mjs
// Some sites block automatic checks (they answer 403 to robots). Those are listed as
// "check by hand": open them in your browser once to be sure.
import { loadSite } from './load.mjs';

const FS = loadSite({ languages: false });
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36';

const jobs = FS.jobBoards.map((b) => ({ id: 'job board: ' + b.id, url: b.url({ what: 'cook', city: FS.jobCities[0], km: 10, partTime: true }), botBlocked: b.id !== 'jobbank' }));
const list = [
  ...Object.entries(FS.links).flatMap(([id, l]) => [
    { id, url: l.url, botBlocked: l.botBlocked },
    ...(l.urlFr ? [{ id: id + ' (fr)', url: l.urlFr, botBlocked: l.botBlocked }] : []),
  ]),
  ...jobs,
];

async function check(item) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 25000);
  try {
    const res = await fetch(item.url, { redirect: 'follow', signal: ctrl.signal, headers: { 'user-agent': UA, 'accept-language': 'en-CA,en;q=0.9' } });
    const body = await res.text();
    const notFoundPage = /<title>[^<]*(page not found|not found|pas trouvé|can.t find that page)/i.test(body);
    if (res.ok && !notFoundPage) return { ...item, status: 'ok', code: res.status, final: res.url };
    if ((res.status === 403 || res.status === 429 || (res.status >= 300 && res.status < 400)) && item.botBlocked) return { ...item, status: 'manual', code: res.status };
    return { ...item, status: 'broken', code: notFoundPage ? `${res.status} (not-found page)` : res.status };
  } catch (e) {
    return { ...item, status: item.botBlocked ? 'manual' : 'broken', code: e.name };
  } finally {
    clearTimeout(timer);
  }
}

const results = [];
const queue = [...list];
await Promise.all(Array.from({ length: 6 }, async () => {
  while (queue.length) results.push(await check(queue.shift()));
}));

const by = (s) => results.filter((r) => r.status === s);
for (const r of by('broken')) console.log(`BROKEN  ${r.code}  ${r.id}\n        ${r.url}`);
for (const r of by('manual')) console.log(`CHECK BY HAND  ${r.id}  (site blocks robots: ${r.code})\n        ${r.url}`);
const moved = by('ok').filter((r) => r.final && r.final.replace(/\/$/, '') !== r.url.replace(/\/$/, '') && !r.id.startsWith('job board'));
for (const r of moved) console.log(`MOVED (works, but consider updating)  ${r.id}\n        ${r.url}\n     -> ${r.final}`);
console.log(`\n${by('ok').length} ok, ${by('manual').length} to check by hand, ${by('broken').length} broken (of ${results.length}).`);
process.exitCode = by('broken').length ? 1 : 0;
