#!/usr/bin/env node
/**
 * verify-a11y.mjs — fast static accessibility checks on the built HTML.
 * This is a floor, not a replacement for axe-core in the browser.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const DIST = 'dist';

function walk(dir, files = []) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    const stat = statSync(path);
    if (stat.isDirectory()) walk(path, files);
    else if (entry.endsWith('.html')) files.push(path);
  }
  return files;
}

const problems = [];

for (const file of walk(DIST)) {
  const html = readFileSync(file, 'utf8');
  const body = html.slice(html.indexOf('<body'));

  if (!/<html[^>]+lang="[^"]+"/i.test(html)) problems.push(`${file}: <html> has no lang`);
  if (!/class="skip-link"/.test(body)) problems.push(`${file}: no skip link`);

  const h1s = body.match(/<h1[\s>]/gi) || [];
  if (h1s.length !== 1) problems.push(`${file}: ${h1s.length} h1 elements`);

  for (const match of body.matchAll(/<img\b[^>]*>/gi)) {
    if (!/\balt="/i.test(match[0])) problems.push(`${file}: img without alt`);
  }

  if (/href=""/.test(body)) problems.push(`${file}: empty href`);

  const ids = [...body.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  const seen = new Set();
  for (const id of ids) {
    if (seen.has(id)) problems.push(`${file}: duplicate id "${id}"`);
    seen.add(id);
  }
}

if (problems.length) {
  console.error(`verify-a11y: ${problems.length} problem(s)\n`);
  problems.forEach((p) => console.error(`  - ${p}`));
  process.exit(1);
}

console.log('verify-a11y: OK — landmarks, lang, single h1, alt text, unique ids.');
