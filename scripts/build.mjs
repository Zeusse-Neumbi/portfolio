#!/usr/bin/env node
/**
 * build.mjs — zero-dependency static site builder.
 *
 * Why no framework: see docs/decisions/0001-zero-dependency-build.md.
 * The site is small, static, and must be reproducible on a slow connection.
 */
import {
  cpSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
  existsSync,
} from 'node:fs';
import { join, dirname } from 'node:path';

const ROOT = process.cwd();
const DIST = join(ROOT, 'dist');
const SITE = 'https://zeusse-neumbi.me';

const identity = JSON.parse(readFileSync('src/data/identity.json', 'utf8'));
const metrics = JSON.parse(readFileSync('src/data/metrics.json', 'utf8'));
const caseStudies = JSON.parse(readFileSync('src/data/case-studies.json', 'utf8'));
const projects = JSON.parse(readFileSync('src/data/projects.json', 'utf8'));

/* ------------------------------------------------------------------ helpers */

const esc = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]
  );

const pad = (n) => String(n).padStart(2, '0');

const tags = (items) => items.map((item) => `<span class="tag">${esc(item)}</span>`).join('');

/* ------------------------------------------------------------------- layout */

const nav = [
  { href: '/work/', label: 'Work' },
  { href: '/about/', label: 'About' },
  { href: '/for-clients/', label: 'For clients' },
];

function layout({ title, description, canonical, body, type = 'website' }) {
  const canonicalUrl = new URL(canonical, SITE).href;
  const ogImage = new URL('/og.png', SITE).href;
  const current = canonical.replace(/\/$/, '') || '/';

  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: identity.name,
    alternateName: identity.displayName,
    url: SITE,
    jobTitle: 'Backend & AI Engineer',
    description: identity.positioning,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Douala',
      addressCountry: 'CM',
    },
    alumniOf: identity.education.map((entry) => entry.school),
    knowsLanguage: ['en', 'fr'],
    sameAs: [identity.links.github, identity.links.linkedin, identity.links.org],
  };

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <link rel="canonical" href="${esc(canonicalUrl)}" />
  <meta name="theme-color" content="#f5f1e8" />
  <meta name="author" content="${esc(identity.name)}" />
  <meta property="og:type" content="${esc(type)}" />
  <meta property="og:site_name" content="${esc(identity.name)}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${esc(canonicalUrl)}" />
  <meta property="og:image" content="${esc(ogImage)}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${esc(ogImage)}" />
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <link rel="stylesheet" href="/styles/tokens.css" />
  <link rel="stylesheet" href="/styles/base.css" />
  <script type="application/ld+json">${JSON.stringify(person)}</script>
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>

  <header class="site-header">
    <div class="container nav">
      <a class="brand" href="/">Zeusse <span>Neumbi</span></a>
      <ul class="nav-links">
        ${nav
          .map(
            (item) =>
              `<li><a href="${item.href}"${
                current === item.href.replace(/\/$/, '') ? ' aria-current="page"' : ''
              }>${item.label}</a></li>`
          )
          .join('\n        ')}
      </ul>
      <span class="nav-status">Available</span>
    </div>
  </header>

  <main id="main">
${body}
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <p class="footer-meta">Neumbi Kemgang Zeusse · Douala, Cameroon · ${new Date().getFullYear()}</p>
      <ul class="footer-links">
        <li><a href="${identity.links.github}">GitHub</a></li>
        <li><a href="${identity.links.linkedin}">LinkedIn</a></li>
        <li><a href="mailto:${identity.email}">Email</a></li>
        <li><a href="/work/">Work</a></li>
      </ul>
    </div>
  </footer>
</body>
</html>`;
}

/* --------------------------------------------------------------- components */

function caseRow(cs, index) {
  return `<a class="work-row reveal" href="/work/${cs.slug}/" style="--index:${index}">
  <span class="work-index" aria-hidden="true">${pad(index + 1)}</span>
  <span>
    <span class="work-title">${esc(cs.name)}</span>
    <span class="work-claim">${esc(cs.claim)}</span>
    <span class="work-meta">
      <span>${esc(cs.year)}</span>
      <span>${esc(cs.status.split(' · ')[0])}</span>
      <span>${esc(cs.stack.slice(0, 3).join(' · '))}</span>
    </span>
  </span>
  <span class="work-side">
    <span class="work-metric">${esc(cs.metricValue)}</span>
    <span class="work-metric-label">${esc(cs.metricLabel)}</span>
    <span class="work-arrow" aria-hidden="true">→</span>
  </span>
</a>`;
}

function figure(fig) {
  return `<figure class="figure">
  <img src="${esc(fig.src)}" alt="${esc(fig.alt)}" width="${fig.width}" height="${fig.height}" loading="lazy" decoding="async" />
  <figcaption>${esc(fig.caption)}</figcaption>
</figure>`;
}

function metricTable(rows) {
  return `<table class="metrics-table">
  <thead><tr><th scope="col">Value</th><th scope="col">Measure</th></tr></thead>
  <tbody>
    ${rows
      .map(
        (row) =>
          `<tr><td class="value">${esc(row.value)}</td><td class="label">${esc(row.label)}</td></tr>`
      )
      .join('\n    ')}
  </tbody>
</table>`;
}

/* -------------------------------------------------------------------- pages */

function homePage() {
  const z = metrics.zearn;
  const proof = [
    { value: `${z.p95_today_ms} ms`, label: 'p95, Today page' },
    { value: String(z.tests_phpunit), label: 'PHPUnit tests' },
    { value: String(z.ci_jobs), label: 'CI jobs per pull request' },
    { value: `${z.blind_agreement_pct}%`, label: 'blind agreement, target 95%' },
  ];

  const principles = [
    {
      title: 'Every claim carries its source',
      body: 'A number on this site exists in a metrics file. A claim about a product maps to a test, a screenshot, a commit, or a live URL. If I cannot point to the evidence, I delete the sentence.',
    },
    {
      title: 'Limits are part of the result',
      body: 'Each case study ends with what does not work yet. A study platform with 92.9% agreement against a 95% target is more useful described honestly than rounded up.',
    },
    {
      title: 'Shipping is a feature',
      body: 'Installers for five platforms, a release with checksums, a migration path, a rollback. The unglamorous parts are where most projects stop, and where trust is actually built.',
    },
  ];

  const body = `  <section class="container hero">
    <span class="eyebrow">Available for remote roles</span>
    <h1>Neumbi Kemgang <em>Zeusse</em></h1>
    <p class="lede">${esc(identity.tagline)} I am a backend and AI engineer in Douala, working mostly in Laravel, Python, and TypeScript.</p>
    <p class="current">Currently: <strong>ZearnAI</strong> — a study platform that refuses to generate a question it cannot cite.</p>
    <div class="actions">
      <a class="btn" href="/work/zearn-ai/">Read the ZearnAI case study</a>
      <a class="btn btn-ghost" href="/resume.pdf">Download CV</a>
    </div>
  </section>

  <section class="container" aria-label="Selected metrics">
    <div class="proof reveal">
      ${proof
        .map(
          (item) =>
            `<div class="proof-item"><span class="proof-value">${esc(item.value)}</span><span class="proof-label">${esc(item.label)}</span></div>`
        )
        .join('\n      ')}
    </div>
  </section>

  <section class="section container">
    <div class="section-head">
      <h2>Selected work</h2>
      <span class="kicker">Four projects</span>
    </div>
    <div class="work-list">
      ${caseStudies.map((cs, i) => caseRow(cs, i)).join('\n      ')}
    </div>
  </section>

  <section class="section container">
    <div class="section-head">
      <h2>How I work</h2>
      <span class="kicker">Three rules</span>
    </div>
    <div class="proof" style="border-bottom:0">
      ${principles
        .map(
          (p, i) => `<div class="proof-item reveal" style="--index:${i}">
        <span class="kicker">0${i + 1}</span>
        <h3 style="margin-top:12px;font-size:1.25rem">${esc(p.title)}</h3>
        <p style="margin-top:8px;font-size:0.9375rem;color:var(--muted);max-width:34ch">${esc(p.body)}</p>
      </div>`
        )
        .join('\n      ')}
    </div>
  </section>

  <section class="section container">
    <div class="measure prose-wide">
      <span class="kicker">Currently</span>
      <h2 style="margin-top:12px">Building, studying, and looking for the next step</h2>
      <p style="margin-top:24px">I am finishing an M.Sc. in software engineering at ENSPD and working as an implementation lead on Z-Team Lingua, a local-first accessibility layer for Fulfulde and Yemba speakers using digital financial services.</p>
      <p>${esc(identity.availability)}</p>
      <ul class="link-list">
        <li><a href="mailto:${identity.email}">Email</a></li>
        <li><a href="${identity.links.github}">GitHub</a></li>
        <li><a href="${identity.links.linkedin}">LinkedIn</a></li>
        <li><a href="/about/">About</a></li>
      </ul>
    </div>
  </section>`;

  return layout({
    title: 'Neumbi Kemgang Zeusse — Backend & AI Engineer',
    description: identity.positioning,
    canonical: '/',
    body,
  });
}

function workPage() {
  const body = `  <section class="container case-header">
    <span class="kicker">Selected work</span>
    <h1>Four systems, and what each one cost.</h1>
    <p class="case-claim">Each case study follows the same structure: context, constraints, architecture, three decisions with their tradeoffs, evidence, and what does not work yet.</p>
  </section>

  <section class="container" style="padding-bottom:64px">
    <div class="work-list">
      ${caseStudies.map((cs, i) => caseRow(cs, i)).join('\n      ')}
    </div>
  </section>

  <section class="section container">
    <div class="section-head">
      <h2>More work</h2>
      <span class="kicker">Supporting projects</span>
    </div>
    <div class="work-list">
      ${projects
        .map(
          (p, i) => `<div class="work-row reveal" style="--index:${i}">
        <span class="work-index" aria-hidden="true">${pad(i + 5)}</span>
        <span>
          <span class="work-title">${
            p.href ? `<a href="${esc(p.href)}" style="color:inherit;text-decoration:none">${esc(p.name)}</a>` : esc(p.name)
          }</span>
          <span class="work-claim">${esc(p.claim)}</span>
          <span class="work-meta"><span>${esc(p.year)}</span><span>${esc(p.status)}</span><span>${esc(p.stack.join(' · '))}</span></span>
        </span>
        <span class="work-side">
          <span class="work-metric">${esc(p.metric)}</span>
          <span class="work-metric-label">${esc(p.metricLabel)}</span>
        </span>
      </div>`
        )
        .join('\n      ')}
    </div>
  </section>`;

  return layout({
    title: 'Work — Neumbi Kemgang Zeusse',
    description:
      "Four systems: cited study material, a local-first language layer, a shipped desktop editor, and a small studio's engineering standards.",
    canonical: '/work/',
    body,
  });
}

function casePage(cs) {
  const index = caseStudies.findIndex((item) => item.slug === cs.slug);
  const next = caseStudies[(index + 1) % caseStudies.length];

  const meta = [
    { term: 'Role', value: cs.role },
    { term: 'Timeframe', value: cs.timeframe },
    { term: 'Status', value: cs.status },
    { term: 'Stack', value: cs.stack.slice(0, 4).join(', ') },
  ];

  const sections = cs.sections
    .map((section) => {
      const decisions =
        section.id === 'decisions'
          ? `<div style="margin-top:32px">${cs.decisions
              .map(
                (decision) => `<div class="decision">
          <span class="decision-label">Decision</span>
          <h3>${esc(decision.title)}</h3>
          <p>${esc(decision.body)}</p>
          <p class="cost"><strong>Cost:</strong> ${esc(decision.cost)}</p>
        </div>`
              )
              .join('\n        ')}</div>`
          : '';

      const evidence = section.id === 'evidence' ? metricTable(cs.metrics) : '';

      return `<section class="case-section" id="${esc(section.id)}">
      <h2>${esc(section.heading)}</h2>
      <div class="prose">
        ${section.body.map((paragraph) => `<p>${esc(paragraph)}</p>`).join('\n        ')}
      </div>
      ${
        section.items
          ? `<ul>${section.items.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>`
          : ''
      }
      ${decisions}
      ${evidence}
      ${section.figure ? figure(section.figure) : ''}
    </section>`;
    })
    .join('\n    ');

  const body = `  <article>
    <header class="container case-header">
      <span class="kicker">Case study · ${pad(index + 1)}</span>
      <h1>${esc(cs.name)}</h1>
      <p class="case-claim">${esc(cs.claim)}</p>
      <p style="margin-top:16px;max-width:64ch;color:var(--muted)">${esc(cs.summary)}</p>
      <dl class="meta-grid">
        ${meta
          .map(
            (item) =>
              `<div class="meta-item"><dt>${esc(item.term)}</dt><dd>${esc(item.value)}</dd></div>`
          )
          .join('\n        ')}
      </dl>
    </header>

    <div class="container case-body">
      ${sections}

      <section class="case-section" id="limits">
        <h2>What does not work yet</h2>
        <div class="callout">
          <ul>${cs.limits.map((limit) => `<li>${esc(limit)}</li>`).join('')}</ul>
        </div>
      </section>

      <section class="case-section">
        <h2>Links</h2>
        <ul class="link-list">
          ${cs.links
            .map((link) => `<li><a href="${esc(link.href)}">${esc(link.label)}</a></li>`)
            .join('\n          ')}
          <li><a href="mailto:${identity.email}?subject=${encodeURIComponent(`About ${cs.name}`)}">Ask me about it</a></li>
        </ul>
      </section>

      <nav class="section container" aria-label="Next case study" style="display:flex;justify-content:space-between;gap:24px;flex-wrap:wrap;padding-inline:0">
        <a href="/work/">← All work</a>
        <a href="/work/${next.slug}/">Next: ${esc(next.name)} →</a>
      </nav>
    </div>
  </article>`;

  return layout({
    title: `${cs.name} — case study — Neumbi Kemgang Zeusse`,
    description: cs.claim,
    canonical: `/work/${cs.slug}/`,
    type: 'article',
    body,
  });
}

function aboutPage() {
  const z = metrics.zearn;
  const zt = metrics.zteam;

  const timeline = [
    ['2022 — 2026', 'Licence en Informatique', 'Université de Ngaoundéré'],
    ['2025 — present', 'M.Sc. Software Engineering', 'ENSPD, Douala'],
    ['2025 — present', 'Owner and engineer', 'G6CODERS, a student-run software studio'],
    ['Jul — Sep 2026', 'IT intern', 'ENSAI — academic management automation'],
    ['Oct 2026 — present', 'ZearnAI', 'Source-grounded study platform'],
    ['Nov 2026', 'Z-Team Lingua', 'Fulfulde accessibility layer for financial services'],
  ];

  const body = `  <section class="container case-header">
    <span class="kicker">About</span>
    <h1>I build for the reader who has less context than the system assumes.</h1>
    <p class="case-claim">Most of my work starts from the same observation: the people who need software most are the ones least served by its assumptions.</p>
  </section>

  <section class="container case-body" style="padding-top:0">
    <div class="prose-wide prose">
      <p>I am a software engineering student at ENSPD in Douala and a backend and AI engineer. My main project, <a href="/work/zearn-ai/">ZearnAI</a>, turns a learner's own course documents into cited practice questions and a daily study plan. The constraint that shaped it is simple: the system must not generate a question it cannot ground in the learner's material.</p>
      <p>That constraint is not a feature. It changes the architecture. It means a two-tier evidence model, section-role gating so a foreword cannot become quiz material, and a deterministic planner instead of a model that improvises a schedule. It also means the system sometimes refuses to produce something, which is a harder product decision than it sounds.</p>
      <p>Before ZearnAI I worked on the unglamorous side of document ingestion: OCR, layout analysis, de-duplication, and a reproducible evaluation harness. I care about migrations, coverage gates, runbooks, and knowing what happens when the model service is down. A system that only works in the happy path is a demo, not a product.</p>
      <p>I also build for people who are usually left out. <a href="/work/z-team-lingua/">Z-Team Lingua</a> is a local-first Chrome extension that translates a banking interface into Fulfulde and speaks it, without ever altering an amount, a name, or an account number. It runs entirely on the device because the privacy claim has to be verifiable, not a policy.</p>
      <p>I work in French and English, and I am available for remote internships and junior backend or AI roles.</p>
    </div>

    <div class="section" style="margin-top:48px">
      <div class="section-head"><h2>Timeline</h2><span class="kicker">Dated facts</span></div>
      <ul class="timeline">
        ${timeline
          .map(
            ([when, what, where]) =>
              `<li><span class="when">${esc(when)}</span><span class="what"><strong>${esc(what)}</strong><span>${esc(where)}</span></span></li>`
          )
          .join('\n        ')}
      </ul>
    </div>

    <div class="section" id="impact" style="margin-top:48px">
      <div class="section-head"><h2>Access, not novelty</h2><span class="kicker">Why it matters</span></div>
      <div class="prose-wide prose">
        <p>ZearnAI exists because exam material in Cameroon is scarce and unevenly distributed. A student with a clean textbook and a fast connection can ask a general assistant anything. A student with a photocopied past paper and a phone cannot.</p>
        <p>Z-Team Lingua exists because a mobile wallet is only useful if you can read the fee screen. The extension does not ask a bank to rebuild its product in Fulfulde; it meets the interface where it is.</p>
        <p>I also teach. I wrote and delivered a three-session beginner Python course designed for classrooms with no projector and unreliable internet — the constraints most tutorials quietly assume away.</p>
      </div>
    </div>

    <div class="section" style="margin-top:48px">
      <div class="section-head"><h2>Facts</h2><span class="kicker">Current state</span></div>
      <table class="metrics-table">
        <tbody>
          <tr><td class="label">Current projects</td><td class="value">${z.home_states} UI states · ${zt.ci_workflows} CI workflows</td></tr>
          <tr><td class="label">Languages</td><td class="value">${esc(identity.languages.join(' · '))}</td></tr>
          <tr><td class="label">Based in</td><td class="value">${esc(identity.location)} (GMT+1)</td></tr>
          <tr><td class="label">Availability</td><td class="value">${esc(identity.availability)}</td></tr>
          <tr><td class="label">Contact</td><td class="value"><a href="mailto:${identity.email}">${esc(identity.email)}</a></td></tr>
        </tbody>
      </table>
      <ul class="link-list">
        <li><a href="${identity.links.github}">GitHub</a></li>
        <li><a href="${identity.links.linkedin}">LinkedIn</a></li>
        <li><a href="${identity.links.org}">G6CODERS</a></li>
        <li><a href="/resume.pdf">Download CV (PDF)</a></li>
      </ul>
    </div>
  </section>`;

  return layout({
    title: 'About — Neumbi Kemgang Zeusse',
    description:
      'Backend and AI engineer in Douala. Laravel, Python, TypeScript. Studying software engineering at ENSPD.',
    canonical: '/about/',
    body,
  });
}

function clientsPage() {
  const services = [
    {
      title: 'Web product delivery',
      body: 'A working product slice, not a prototype: authentication, roles, an admin surface, a database with migrations, and a deployment you can operate.',
      stack: 'Laravel · React · PostgreSQL',
    },
    {
      title: 'Document and AI pipelines',
      body: 'OCR, layout analysis, retrieval, and evaluation for teams whose material is trapped in PDFs. Delivered with a harness that measures quality instead of guessing.',
      stack: 'Python · pgvector · evaluation',
    },
    {
      title: 'Backend and data foundations',
      body: 'Schema design, API contracts, queue workers, backups, and monitoring for a system that already exists and has outgrown its first version.',
      stack: 'API design · Docker · observability',
    },
  ];

  const process = [
    ['01', 'Scope', 'One page: the problem, the users, what is in the first slice, what is explicitly out.'],
    ['02', 'Slice', 'A working vertical slice every two weeks, deployed to a staging URL you can open.'],
    ['03', 'Harden', 'Tests, migrations, backups, and a runbook for the failures that will actually happen.'],
    ['04', 'Hand over', 'A repository you can build, a short video walkthrough, and a week of support after delivery.'],
  ];

  const body = `  <section class="container case-header">
    <span class="kicker">For clients</span>
    <h1>I build small systems that have to work on a phone, offline, or in French.</h1>
    <p class="case-claim">Scoped engagements alongside my studies. Typical project: four to eight weeks, one clear slice, a repository you can operate afterwards.</p>
  </section>

  <section class="container" style="padding-bottom:48px">
    <div class="work-list">
      ${services
        .map(
          (service) => `<div class="work-row">
        <span class="work-index" aria-hidden="true">—</span>
        <span>
          <span class="work-title">${esc(service.title)}</span>
          <span class="work-claim">${esc(service.body)}</span>
          <span class="work-meta">${esc(service.stack)}</span>
        </span>
        <span class="work-side" aria-hidden="true"></span>
      </div>`
        )
        .join('\n      ')}
    </div>
  </section>

  <section class="section container">
    <div class="section-head"><h2>How a project runs</h2><span class="kicker">Four steps</span></div>
    <div class="proof" style="border-bottom:0">
      ${process
        .map(
          ([step, title, body], i) => `<div class="proof-item reveal" style="--index:${i}">
        <span class="kicker">${step}</span>
        <h3 style="margin-top:12px;font-size:1.25rem">${esc(title)}</h3>
        <p style="margin-top:8px;font-size:0.9375rem;color:var(--muted);max-width:32ch">${esc(body)}</p>
      </div>`
        )
        .join('\n      ')}
    </div>
  </section>

  <section class="section container">
    <div class="measure prose-wide">
      <span class="kicker">Selected engagement</span>
      <h2 style="margin-top:12px">Rental management for a Douala property operator</h2>
      <p style="margin-top:24px">A two-person engagement to design and deliver a rental-management platform: buildings, units, tenants, leases, rent, receipts, and a tenant portal. The work started with a phased delivery plan, a cost model in XAF, and an explicit decision not to hold client funds.</p>
      <p>The architecture is a Laravel API with a Filament admin, a PWA first, and a Flutter client second. The first release is the core rental loop; payments and messaging follow. The client funds infrastructure; the engagement covers design, implementation, and operation.</p>
      <p class="kicker" style="margin-top:24px">Client name withheld. Details shared with permission.</p>
    </div>
  </section>

  <section class="section container">
    <div class="measure">
      <h2>Start a conversation</h2>
      <p style="margin-top:16px">Tell me the problem, who has it, and what a useful first version would change. I will reply with a scope, a rough timeline, and an honest answer about whether I am the right person for it.</p>
      <div class="actions">
        <a class="btn" href="mailto:${identity.email}?subject=${encodeURIComponent('Project enquiry')}">Email me about a project</a>
        <a class="btn btn-ghost" href="/work/">See the work</a>
      </div>
    </div>
  </section>`;

  return layout({
    title: 'For clients — Neumbi Kemgang Zeusse',
    description:
      'Scoped software delivery in Douala: web products, document and AI pipelines, and backend foundations.',
    canonical: '/for-clients/',
    body,
  });
}

function notFoundPage() {
  const body = `  <section class="container case-header">
    <span class="kicker">404</span>
    <h1>This page is not in the corpus.</h1>
    <p class="case-claim">Nothing is cited here. Try the work index, or the home page.</p>
    <div class="actions">
      <a class="btn" href="/work/">All work</a>
      <a class="btn btn-ghost" href="/">Home</a>
    </div>
  </section>`;

  return layout({
    title: 'Page not found — Neumbi Kemgang Zeusse',
    description: 'That page does not exist. The work index is a better place to start.',
    canonical: '/404.html',
    body,
  });
}

/* -------------------------------------------------------------------- write */

function write(path, content) {
  const target = join(DIST, path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, content);
}

rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });

write('index.html', homePage());
write('work/index.html', workPage());
for (const cs of caseStudies) write(`work/${cs.slug}/index.html`, casePage(cs));
write('about/index.html', aboutPage());
write('for-clients/index.html', clientsPage());
write('404.html', notFoundPage());

const urls = ['/', '/work/', '/about/', '/for-clients/', ...caseStudies.map((cs) => `/work/${cs.slug}/`)];
write(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((path) => `  <url><loc>${SITE}${path}</loc></url>`).join('\n')}
</urlset>
`
);

// static files
cpSync('public', DIST, { recursive: true });
cpSync('src/styles', join(DIST, 'styles'), { recursive: true });
mkdirSync(join(DIST, 'cv'), { recursive: true });
cpSync('src/cv/cv.html', join(DIST, 'cv', 'index.html'));

const count = urls.length + 1;
console.log(`build: ${count} pages → dist/`);
