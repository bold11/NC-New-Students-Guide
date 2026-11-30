// Loads the site's data files (classic browser scripts) into Node so the tools can check them.
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function loadSite({ languages = true } = {}) {
  const ctx = vm.createContext({ console });
  ctx.window = ctx; // in the browser, window is the global object
  const files = ['js/config.js', 'data/links.js', 'data/places.js', 'data/steps.js', 'data/job-boards.js', 'data/help.js', 'lang/en.js'];
  for (const f of files) vm.runInContext(readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
  if (languages) {
    for (const l of ctx.FS.config.languages) {
      const f = `lang/${l.code}.js`;
      if (l.code !== 'en' && existsSync(path.join(root, f))) vm.runInContext(readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
    }
  }
  return ctx.FS;
}
