// Checks the content for mistakes: missing text, unknown link ids, wrong labels,
// and which words each translation is still missing.
// Run from the project folder:  node tools/check-content.mjs
import { loadSite } from './load.mjs';

const FS = loadSite();
const problems = [];
const en = FS.lang.en;

const get = (obj, p) => p.split('.').reduce((v, k) => (v == null ? undefined : v[k]), obj);

// Steps
const ids = new Set();
for (const s of FS.steps) {
  if (ids.has(s.id)) problems.push(`Step id used twice: ${s.id}`);
  ids.add(s.id);
  if (!FS.phases.includes(s.phase)) problems.push(`${s.id}: unknown phase "${s.phase}"`);
  if (!['all', 'domestic', 'international'].includes(s.label)) problems.push(`${s.id}: unknown label "${s.label}"`);
  const text = en.steps[s.id];
  if (!text) { problems.push(`${s.id}: no English text in lang/en.js`); continue; }
  for (const f of ['title', 'short', 'why']) if (!text[f]) problems.push(`${s.id}: missing English "${f}"`);
  if (!Array.isArray(text.how) || !text.how.length) problems.push(`${s.id}: missing English "how" list`);
  if (s.facts && !Array.isArray(text.facts)) problems.push(`${s.id}: facts: true but no "facts" list`);
  for (const l of s.links || []) {
    const lid = typeof l === 'string' ? l : l.id;
    if (!FS.links[lid]) problems.push(`${s.id}: unknown link id "${lid}"`);
    if (typeof l === 'object' && l.for && !['domestic', 'international'].includes(l.for)) problems.push(`${s.id}: link "${lid}" has unknown for "${l.for}"`);
  }
}
for (const id of Object.keys(en.steps)) if (!ids.has(id)) problems.push(`lang/en.js has text for a step that doesn't exist: ${id}`);

// Links need an English label
for (const id of Object.keys(FS.links)) if (!en.links[id]) problems.push(`Link "${id}" has no label in lang/en.js links`);
for (const c of [...FS.helpContacts, ...FS.helpCollege]) if (c.link && !FS.links[c.link]) problems.push(`Help item "${c.id}" uses unknown link "${c.link}"`);
for (const id of FS.helpSafety) if (!FS.links[id]) problems.push(`Help safety uses unknown link "${id}"`);

// Translations: list every English text path, then see what each language is missing.
function paths(obj, prefix = '') {
  return Object.entries(obj).flatMap(([k, v]) => {
    const p = prefix ? `${prefix}.${k}` : k;
    if (Array.isArray(v) || typeof v !== 'object' || v === null) return [p];
    return paths(v, p);
  });
}
const all = paths(en);
console.log(problems.length ? `PROBLEMS (${problems.length}):\n- ` + problems.join('\n- ') : 'Content: no problems found.');
console.log(`\nEnglish has ${all.length} texts.`);
for (const l of FS.config.languages.filter((x) => x.code !== 'en')) {
  const dict = FS.lang[l.code];
  if (!dict) { console.log(`${l.code}: no file yet (lang/${l.code}.js)${l.ready ? '  <-- marked ready in js/config.js!' : ''}`); continue; }
  const missing = all.filter((p) => {
    const v = get(dict, p);
    if (v === undefined || v === '') return true;
    const ev = get(en, p);
    return Array.isArray(ev) && (!Array.isArray(v) || v.length !== ev.length);
  });
  const placeholders = all.filter((p) => {
    const ev = get(en, p), v = get(dict, p);
    if (typeof ev !== 'string' || typeof v !== 'string') return false;
    const need = (ev.match(/\{\w+\}/g) || []).sort().join();
    return need !== (v.match(/\{\w+\}/g) || []).sort().join();
  });
  console.log(`${l.code}: ${all.length - missing.length}/${all.length} translated${l.ready ? '' : ' (not marked ready)'}` +
    (missing.length ? `\n   missing: ${missing.slice(0, 12).join(', ')}${missing.length > 12 ? ` … (+${missing.length - 12} more)` : ''}` : '') +
    (placeholders.length ? `\n   PLACEHOLDER MISMATCH: ${placeholders.join(', ')}` : ''));
  if (placeholders.length) problems.push(`${l.code}: placeholder mismatch`);
}
process.exitCode = problems.length ? 1 : 0;
