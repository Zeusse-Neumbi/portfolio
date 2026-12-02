#!/usr/bin/env node
/**
 * verify-numbers.mjs
 *
 * Fails if a numeral rendered on the site is not present in the data files.
 * The point is to make invented metrics impossible to ship.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const DIST = 'dist';
const DATA_FILES = [
  'src/data/metrics.json',
  'src/data/projects.json',
  'src/data/case-studies.json',
  'src/data/identity.json',
];

// Integers that are part of layout, ordering, or dates rather than claims.
const ALWAYS_ALLOWED = new Set();
for (let i = 0; i <= 20; i += 1) ALWAYS_ALLOWED.add(String(i));
for (let year = 2022; year <= 2027; year += 1) ALWAYS_ALLOWED.add(String(year));
ALWAYS_ALLOWED.add('404');

function collectNumbers(value, out) {
  if (typeof value === 'number') {
    out.add(String(value));
    return;
  }
  if (typeof value === 'string') {
    for (const match of value.matchAll(/\d+(?:[.,]\d+)?/g)) {
      out.add(match[0].replace(',', '.'));
    }
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item) => collectNumbers(item, out));
    return;
  }
  if (value && typeof value === 'object') {
    Object.values(value).forEach((item) => collectNumbers(item, out));
  }
}

function walk(dir, files = []) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    const stat = statSync(path);
    if (stat.isDirectory()) walk(path, files);
    else if (entry.endsWith('.html')) files.push(path);
  }
  return files;
}

function visibleText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z]+;/gi, ' ')
    .replace(/&#\d+;/g, ' ')
    .replace(/\b\d{1,3}(?:\.\d{1,3}){3}\b/g, ' ')
    .replace(/\s+/g, ' ');
}

const allowed = new Set(ALWAYS_ALLOWED);
for (const file of DATA_FILES) {
  collectNumbers(JSON.parse(readFileSync(file, 'utf8')), allowed);
}

const files = walk(DIST);
const violations = [];

for (const file of files) {
  const text = visibleText(readFileSync(file, 'utf8'));
  for (const match of text.matchAll(/(?<![\w.])\d+(?:[.,]\d+)?(?![\w])/g)) {
    const value = match[0].replace(',', '.');
    const normalized = value.replace(/^0+(?=\d)/, '');
    if (!allowed.has(value) && !allowed.has(normalized)) {
      const start = Math.max(0, match.index - 40);
      const context = text.slice(start, match.index + 40).trim();
      violations.push({ file, value, context });
    }
  }
}

if (violations.length) {
  console.error(`verify-numbers: ${violations.length} untraceable numeral(s)\n`);
  const seen = new Set();
  for (const v of violations) {
    const key = `${v.file}:${v.value}`;
    if (seen.has(key)) continue;
    seen.add(key);
    console.error(`  ${v.file}  →  ${v.value}`);
    console.error(`    …${v.context}…`);
  }
  console.error('\nAdd the value to src/data/metrics.json, or remove the claim.');
  process.exit(1);
}

console.log(`verify-numbers: OK — ${files.length} pages, all numerals traced to data.`);
