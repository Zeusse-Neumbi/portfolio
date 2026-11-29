#!/usr/bin/env node
/**
 * verify-links.mjs — internal link integrity on the built site.
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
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

function resolveTarget(href) {
  const clean = href.split('#')[0].split('?')[0];
  if (!clean) return null;
  let target = clean.startsWith('/') ? join(DIST, clean) : join(DIST, clean);
  if (clean.endsWith('/')) return join(target, 'index.html');
  if (/\.[a-z0-9]+$/i.test(clean)) return target;
  return existsSync(join(target, 'index.html')) ? join(target, 'index.html') : `${target}.html`;
}

const files = walk(DIST);
const missing = [];
const checked = new Set();

for (const file of files) {
  const html = readFileSync(file, 'utf8');
  const attrs = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
  for (const href of attrs) {
    if (/^(https?:|mailto:|tel:|data:|#|javascript:)/i.test(href)) continue;
    if (!href.startsWith('/')) continue;
    const target = resolveTarget(href);
    if (!target) continue;
    checked.add(href);
    if (!existsSync(target)) missing.push({ file, href, target });
  }
}

if (missing.length) {
  console.error(`verify-links: ${missing.length} broken internal link(s)\n`);
  for (const m of missing) {
    console.error(`  ${m.file}  →  ${m.href}`);
  }
  process.exit(1);
}

console.log(`verify-links: OK — ${checked.size} unique internal targets resolve.`);
