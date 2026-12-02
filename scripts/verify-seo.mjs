#!/usr/bin/env node
/**
 * verify-seo.mjs — technical SEO contract for every built page.
 * Fails on missing or duplicated metadata, bad canonicals, invalid JSON-LD,
 * and a sitemap that does not cover the site.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const DIST = 'dist';
const SITE = 'https://zeusse-neumbi.me';

function walk(dir, files = []) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    const stat = statSync(path);
    if (stat.isDirectory()) walk(path, files);
    else if (entry.endsWith('.html')) files.push(path);
  }
  return files;
}

const meta = (html, attr, name) => {
  const re = new RegExp(`<meta[^>]+${attr}="${name}"[^>]+content="([^"]*)"`, 'i');
  const alt = new RegExp(`<meta[^>]+content="([^"]*)"[^>]+${attr}="${name}"`, 'i');
  return (html.match(re) || html.match(alt) || [])[1] || '';
};

const problems = [];
const titles = new Map();
const descriptions = new Map();
const files = walk(DIST).filter((file) => !file.endsWith('cv/index.html'));

for (const file of files) {
  const html = readFileSync(file, 'utf8');
  const route = '/' + relative(DIST, file).replace(/index\.html$/, '').replace(/\\/g, '/');
  const title = (html.match(/<title>([^<]*)<\/title>/i) || [])[1] || '';
  const description = meta(html, 'name', 'description');
  const canonical = (html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i) || [])[1] || '';
  const ogImage = meta(html, 'property', 'og:image');

  if (title.length < 15 || title.length > 70) {
    problems.push(`${route}: title length ${title.length}`);
  }
  if (description.length < 50 || description.length > 160) {
    problems.push(`${route}: description length ${description.length}`);
  }
  if (!canonical.startsWith(SITE)) {
    problems.push(`${route}: canonical is not absolute (${canonical || 'missing'})`);
  }
  if (!ogImage.startsWith(SITE)) {
    problems.push(`${route}: og:image is not absolute`);
  }
  if (titles.has(title)) problems.push(`${route}: duplicate title with ${titles.get(title)}`);
  else titles.set(title, route);
  if (descriptions.has(description)) {
    problems.push(`${route}: duplicate description with ${descriptions.get(description)}`);
  } else descriptions.set(description, route);

  const blocks = [...html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)];
  if (!blocks.length) problems.push(`${route}: no JSON-LD`);
  for (const block of blocks) {
    try {
      JSON.parse(block[1]);
    } catch {
      problems.push(`${route}: invalid JSON-LD`);
    }
  }
}

const sitemap = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');
for (const file of files) {
  const route = '/' + relative(DIST, file).replace(/index\.html$/, '').replace(/\\/g, '/');
  if (route === '/404.html') continue;
  if (!sitemap.includes(`${SITE}${route}`)) problems.push(`sitemap: missing ${route}`);
}

const robots = readFileSync(join(DIST, 'robots.txt'), 'utf8');
if (!/Sitemap:\s*https:\/\/zeusse-neumbi\.me\/sitemap\.xml/.test(robots)) {
  problems.push('robots.txt: missing sitemap directive');
}
readFileSync(join(DIST, 'llms.txt'), 'utf8');

if (problems.length) {
  console.error(`verify-seo: ${problems.length} problem(s)\n`);
  problems.forEach((problem) => console.error(`  - ${problem}`));
  process.exit(1);
}

console.log(`verify-seo: OK — ${files.length} pages, unique metadata, valid JSON-LD, sitemap complete.`);
