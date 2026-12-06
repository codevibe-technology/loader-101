#!/usr/bin/env node
// Writes dist/static/<id>.html and <id>.css (plus <id>.js for canvas loaders): each loader at its
// default settings with the plain class, for sites that want no JavaScript at all.
//   import 'loader-101/static/truchet.css'   then paste dist/static/truchet.html
import { mkdirSync, writeFileSync } from 'node:fs';
import { toSnippet } from '../dist/index.js';
import { loaders } from '../dist/loaders/index.js';

const out = new URL('../dist/static/', import.meta.url);
mkdirSync(out, { recursive: true });
for (const loader of loaders) {
  const { html, css, js } = toSnippet(loader);
  const head = `/* ${loader.name} · Loader 101 · MIT-0 · default settings */\n`;
  writeFileSync(new URL(`${loader.id}.html`, out), html + '\n');
  writeFileSync(new URL(`${loader.id}.css`, out), head + css + '\n');
  if (js) writeFileSync(new URL(`${loader.id}.js`, out), js + '\n');
}
console.log(`static: ${loaders.length} loaders`);
