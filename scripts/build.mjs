#!/usr/bin/env node
/**
 * build.mjs — zero-dependency static site builder.
 * Design: "The Living Document" — editorial print with purposeful motion.
 */
import {
  cpSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { join, dirname } from 'node:path';

const ROOT = process.cwd();
const DIST = join(ROOT, 'dist');
const SITE = 'https://zeusse-neumbi.me';

const identity = JSON.parse(readFileSync('src/data/identity.json', 'utf8'));
const metrics = JSON.parse(readFileSync('src/data/metrics.json', 'utf8'));
const caseStudies = JSON.parse(readFileSync('src/data/case-studies.json', 'utf8'));
const projects = JSON.parse(readFileSync('src/data/projects.json', 'utf8'));
const citations = JSON.parse(readFileSync('src/data/citations.json', 'utf8'));
const motion = readFileSync('src/scripts/motion.js', 'utf8');
const criticalCss =
  readFileSync('src/styles/tokens.css', 'utf8') +
  readFileSync('src/styles/base.css', 'utf8');

/* ------------------------------------------------------------------ helpers */

const esc = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]
  );

const pad = (n) => String(n).padStart(2, '0');

function diagram(name) {
  return readFileSync(join('public', 'diagrams', `${name}.svg`), 'utf8')
    .replace(/<\?xml[^>]*\?>/, '')
    .replace('<svg ', '<svg class="diagram-svg" ');
}

const PREVIEWS = {
  'zearn-ai': { src: '/images/preview-zearn.webp', label: 'ZearnAI — study plan surface' },
  'z-team-lingua': { src: '/images/preview-zteam.webp', label: 'Fulfulde translation in place' },
  'md-file-editor': { src: '/images/preview-mdeditor.webp', label: 'MD Editor workspace' },
  g6coders: { src: '/diagrams/g6.svg', label: 'G6CODERS contract boundary' },
};

/* ------------------------------------------------------------------- layout */

const nav = [
  { href: '/work/', label: 'Work' },
  { href: '/about/', label: 'About' },
  { href: '/for-clients/', label: 'For clients' },
];

function layout({ title, description, canonical, body, type = 'website', jsonLd = [] }) {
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

  const graph = [person, ...jsonLd];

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
  <style>${criticalCss}</style>
  <script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': graph,
  })}</script>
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

  <script>${motion}</script>
</body>
</html>`;
}

/* --------------------------------------------------------------- components */

function caseRow(cs, index, { preview = false, thumb = false } = {}) {
  const previewData = preview ? ` data-preview="p-${cs.slug}"` : '';
  const thumbMarkup =
    thumb && PREVIEWS[cs.slug]
      ? `<img class="work-thumb" src="${PREVIEWS[cs.slug].src}" alt="" width="640" height="400" loading="lazy" decoding="async" />`
      : '';
  return `<a class="work-row reveal" href="/work/${cs.slug}/" style="--index:${index}"${previewData}>
  ${thumbMarkup}
  <span class="work-index" aria-hidden="true">${pad(index + 1)}</span>
  <span class="work-body">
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
  return `<figure class="figure reveal">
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

function evidenceCard() {
  const z = metrics.zearn;
  const rows = [
    { value: z.p95_today_ms, suffix: ' ms', label: 'p95, Today page', source: 'SLO · Nov 2026' },
    { value: z.tests_phpunit, suffix: '', label: 'PHPUnit tests', source: 'test suite' },
    {
      value: z.blind_agreement_pct,
      suffix: '%',
      label: 'blind agreement',
      source: 'target 95%',
    },
  ];
  return `<aside class="evidence-card" data-tilt aria-label="Evidence">
  <span class="evidence-label">Evidence</span>
  <ul class="evidence-list">
    ${rows
      .map(
        (row) => `<li>
      <span class="evidence-value">${row.value}${row.suffix}</span>
      <span class="evidence-metric">${esc(row.label)}</span>
      <span class="evidence-source">${esc(row.source)}</span>
    </li>`
      )
      .join('\n    ')}
  </ul>
  <a class="evidence-link" href="/work/zearn-ai/">Trace the source →</a>
</aside>`;
}

function heroPortrait() {
  return `<figure class="portrait" data-tilt>
  <div class="portrait-frame">
    <img src="/images/portrait-placeholder.svg" alt="Monogram placeholder for Neumbi Kemgang Zeusse, portrait pending" width="800" height="1000" fetchpriority="high" decoding="async" />
  </div>
</figure>`;
}

function citationWidget() {
  const data = JSON.stringify(citations).replace(/</g, '\\u003c');
  return `<section class="section section--wide container" id="see-it-work">
  <div class="section-head">
    <h2>See it work</h2>
    <span class="kicker">Citation trace · live</span>
  </div>
  <div class="citation-widget" data-citation>
    <div class="citation-questions" role="group" aria-label="Example questions">
      ${citations
        .map(
          (item, index) => `<button type="button" data-citation-id="${item.id}" aria-pressed="${
            index === 0 ? 'true' : 'false'
          }">
        <span class="citation-index">${pad(index + 1)}</span>
        <span>${esc(item.question)}</span>
      </button>`
        )
        .join('\n      ')}
    </div>
    <div class="citation-panel">
      <p class="citation-answer" data-citation-answer aria-live="polite"></p>
      <blockquote class="citation-quote" data-citation-quote></blockquote>
      <p class="citation-source mono" data-citation-source></p>
    </div>
  </div>
  <script type="application/json" id="citation-data">${data}</script>
</section>`;
}

/* -------------------------------------------------------------------- pages */

function homePage() {
  const z = metrics.zearn;
  const words = identity.name.split(' ');
  const h1 = words
    .map(
      (word, index) =>
        `<span class="word" style="--i:${index}">${esc(word)}</span>`
    )
    .join(' ');

  const proof = [
    { value: z.tests_phpunit, suffix: '', label: 'PHPUnit tests' },
    { value: z.ci_jobs, suffix: '', label: 'CI jobs per pull request' },
    { value: z.migrations, suffix: '', label: 'migrations' },
    { value: z.adrs, suffix: '', label: 'architecture decisions' },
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

  const body = `  <section class="hero container">
    <div class="hero-grid">
      <div class="hero-copy">
        <span class="eyebrow"><span class="dot" aria-hidden="true"></span>Available for remote roles</span>
        <h1 aria-label="${esc(identity.name)}">${h1}<span class="caret" aria-hidden="true"></span></h1>
        <p class="role-line">Backend &amp; AI engineer · Douala</p>
        <p class="lede">${esc(identity.tagline)} I currently work mostly in Laravel, Python, and TypeScript.</p>
        <p class="current">Currently: <strong>ZearnAI</strong> — a study platform that refuses to generate a question it cannot cite.</p>
        <div class="actions">
          <a class="btn" href="/work/zearn-ai/">Read the case study</a>
          <a class="btn btn-ghost" href="/resume.pdf">Download CV</a>
        </div>
      </div>
      <div class="hero-visual">
        ${heroPortrait()}
        ${evidenceCard()}
      </div>
    </div>
  </section>

  <section class="container" aria-label="Selected metrics">
    <div class="ledger reveal">
      ${proof
        .map(
          (item) => `<div class="ledger-item">
        <span class="ledger-value">${item.value}${item.suffix}</span>
        <span class="ledger-label">${esc(item.label)}</span>
      </div>`
        )
        .join('\n      ')}
    </div>
  </section>

  <section class="section container">
    <div class="section-head">
      <h2>Selected work</h2>
      <span class="kicker">Four systems</span>
    </div>
    <div class="work-list">
      ${caseStudies.map((cs, i) => caseRow(cs, i)).join('\n      ')}
    </div>
  </section>

  ${citationWidget()}

  <section class="section container">
    <div class="section-head">
      <h2>How I work</h2>
      <span class="kicker">Three rules</span>
    </div>
    <div class="principles">
      ${principles
        .map(
          (p, i) => `<article class="principle reveal" style="--index:${i}">
        <span class="kicker">0${i + 1}</span>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.body)}</p>
      </article>`
        )
        .join('\n      ')}
    </div>
  </section>

  <section class="section container">
    <div class="closing">
      <div>
        <span class="kicker">Currently</span>
        <h2>Building, studying, and looking for the next step</h2>
      </div>
      <div class="closing-body">
        <p>I am finishing an M.Sc. in software engineering at ENSPD and leading implementation on Z-Team Lingua, a local-first accessibility layer for Fulfulde and Yemba speakers using digital financial services.</p>
        <p>${esc(identity.availability)}</p>
        <ul class="link-list">
          <li><a href="mailto:${identity.email}">Email</a></li>
          <li><a href="${identity.links.github}">GitHub</a></li>
          <li><a href="${identity.links.linkedin}">LinkedIn</a></li>
          <li><a href="/about/">About</a></li>
        </ul>
      </div>
    </div>
  </section>`;

  return layout({
    title: 'Neumbi Kemgang Zeusse — Backend & AI Engineer',
    description: identity.positioning,
    canonical: '/',
    body,
    jsonLd: [
      {
        '@type': 'WebSite',
        name: identity.name,
        url: SITE,
        inLanguage: 'en',
      },
    ],
  });
}

function workPage() {
  const body = `  <section class="container case-header">
    <span class="kicker">Selected work</span>
    <h1>Four systems, and what each one cost.</h1>
    <p class="case-claim">Each case study follows the same structure: context, constraints, architecture, three decisions with their tradeoffs, evidence, and what does not work yet.</p>
  </section>

  <section class="container work-split">
    <div class="work-list">
      ${caseStudies.map((cs, i) => caseRow(cs, i, { preview: true, thumb: true })).join('\n      ')}
    </div>
    <aside class="work-preview" aria-hidden="true">
      ${caseStudies
        .map(
          (cs, i) => `<figure class="preview${i === 0 ? ' is-active' : ''}" id="p-${cs.slug}" aria-hidden="${i === 0 ? 'false' : 'true'}">
        <img src="${PREVIEWS[cs.slug].src}" alt="" width="900" height="620" loading="${i === 0 ? 'eager' : 'lazy'}" decoding="async" />
        <figcaption><span class="mono">${pad(i + 1)}</span> ${esc(PREVIEWS[cs.slug].label)}</figcaption>
      </figure>`
        )
        .join('\n      ')}
    </aside>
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
        <span class="work-body">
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
    jsonLd: [
      {
        '@type': 'CollectionPage',
        name: 'Selected work',
        url: `${SITE}/work/`,
        isPartOf: { '@type': 'WebSite', url: SITE },
      },
    ],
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

  const rail = [
    ['context', 'Context'],
    ['constraints', 'Constraints'],
    ['architecture', 'Architecture'],
    ['decisions', 'Decisions'],
    ['evidence', 'Evidence'],
    ['limits', 'Limits'],
  ];

  const sections = cs.sections
    .map((section) => {
      const decisions =
        section.id === 'decisions'
          ? `<div class="decisions">${cs.decisions
              .map(
                (decision, i) => `<div class="decision reveal" style="--index:${i}">
          <span class="decision-label">Decision ${pad(i + 1)}</span>
          <h3>${esc(decision.title)}</h3>
          <p>${esc(decision.body)}</p>
          <p class="cost"><strong>Cost:</strong> ${esc(decision.cost)}</p>
        </div>`
              )
              .join('\n        ')}</div>`
          : '';

      const evidence = section.id === 'evidence' ? metricTable(cs.metrics) : '';

      return `<section class="case-section" id="${esc(section.id)}">
      <span class="case-section-index mono" aria-hidden="true">${pad(
        rail.findIndex(([id]) => id === section.id) + 1
      )}</span>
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
      ${section.id === 'architecture' ? `<blockquote class="pull-quote reveal"><p>${esc(cs.pullQuote)}</p></blockquote>` : ''}
    </section>`;
    })
    .join('\n    ');

  const body = `  <article>
    <header class="container case-header">
      <span class="kicker">Case study · ${pad(index + 1)}</span>
      <h1>${esc(cs.name)}</h1>
      <p class="case-claim">${esc(cs.claim)}</p>
      <p class="case-summary">${esc(cs.summary)}</p>
      <dl class="meta-grid">
        ${meta
          .map(
            (item) =>
              `<div class="meta-item"><dt>${esc(item.term)}</dt><dd>${esc(item.value)}</dd></div>`
          )
          .join('\n        ')}
      </dl>
    </header>

    <div class="container case-shell">
      <aside class="case-rail" aria-label="Case study sections">
        <nav>
          ${rail
            .map(
              ([id, label], i) =>
                `<a href="#${id}"><span class="mono">${pad(i + 1)}</span>${label}</a>`
            )
            .join('\n          ')}
        </nav>
      </aside>
      <div class="case-main">
        <figure class="diagram-full reveal">
          ${diagram(cs.slug === 'zearn-ai' ? 'zearn' : cs.slug === 'z-team-lingua' ? 'zteam' : cs.slug === 'md-file-editor' ? 'mdeditor' : 'g6')}
          <figcaption><span class="mono">Fig. 01</span> — ${esc(cs.name)} system boundary</figcaption>
        </figure>

        ${sections}

        <section class="case-section" id="limits">
          <span class="case-section-index mono" aria-hidden="true">06</span>
          <h2>What does not work yet</h2>
          <div class="callout reveal">
            <ul>${cs.limits.map((limit) => `<li>${esc(limit)}</li>`).join('')}</ul>
          </div>
        </section>

        <section class="case-section" id="links">
          <h2>Links</h2>
          <ul class="link-list">
            ${cs.links
              .map((link) => `<li><a href="${esc(link.href)}">${esc(link.label)}</a></li>`)
              .join('\n            ')}
            <li><a href="mailto:${identity.email}?subject=${encodeURIComponent(`About ${cs.name}`)}">Ask me about it</a></li>
          </ul>
        </section>

        <nav class="case-next" aria-label="Next case study">
          <a href="/work/">← All work</a>
          <a href="/work/${next.slug}/">Next: ${esc(next.name)} →</a>
        </nav>
      </div>
    </div>
  </article>`;

  return layout({
    title: `${cs.name} — case study — Neumbi Kemgang Zeusse`,
    description: cs.claim,
    canonical: `/work/${cs.slug}/`,
    type: 'article',
    body,
    jsonLd: [
      {
        '@type': 'CreativeWork',
        name: cs.name,
        headline: cs.claim,
        description: cs.summary,
        url: `${SITE}/work/${cs.slug}/`,
        author: { '@type': 'Person', name: identity.name },
        keywords: cs.stack.join(', '),
        dateCreated: cs.year,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Work', item: `${SITE}/work/` },
          { '@type': 'ListItem', position: 2, name: cs.name, item: `${SITE}/work/${cs.slug}/` },
        ],
      },
    ],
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

  <section class="container about-grid">
    <div class="about-portrait">
      ${heroPortrait()}
    </div>
    <div class="about-copy prose">
      <p>I am a software engineering student at ENSPD in Douala and a backend and AI engineer. My main project, <a href="/work/zearn-ai/">ZearnAI</a>, turns a learner's own course documents into cited practice questions and a daily study plan. The constraint that shaped it is simple: the system must not generate a question it cannot ground in the learner's material.</p>
      <p>That constraint is not a feature. It changes the architecture. It means a two-tier evidence model, section-role gating so a foreword cannot become quiz material, and a deterministic planner instead of a model that improvises a schedule. It also means the system sometimes refuses to produce something, which is a harder product decision than it sounds.</p>
      <p>Before ZearnAI I worked on the unglamorous side of document ingestion: OCR, layout analysis, de-duplication, and a reproducible evaluation harness. I care about migrations, coverage gates, runbooks, and knowing what happens when the model service is down. A system that only works in the happy path is a demo, not a product.</p>
      <p>I also build for people who are usually left out. <a href="/work/z-team-lingua/">Z-Team Lingua</a> is a local-first Chrome extension that translates a banking interface into Fulfulde and speaks it, without ever altering an amount, a name, or an account number. It runs entirely on the device because the privacy claim has to be verifiable, not a policy.</p>
      <p>I work in French and English, and I am available for remote internships and junior backend or AI roles.</p>
    </div>
  </section>

  <section class="section container">
    <div class="section-head"><h2>Timeline</h2><span class="kicker">Dated facts</span></div>
    <ol class="timeline">
      ${timeline
        .map(
          ([when, what, where], i) =>
            `<li class="reveal" style="--index:${i}"><span class="when mono">${esc(when)}</span><span class="what"><strong>${esc(what)}</strong><span>${esc(where)}</span></span></li>`
        )
        .join('\n      ')}
    </ol>
  </section>

  <section class="section container" id="impact">
    <div class="section-head"><h2>Access, not novelty</h2><span class="kicker">Why it matters</span></div>
    <div class="impact-grid">
      <blockquote class="pull-quote pull-quote--large reveal"><p>A student with a photocopied past paper and a phone cannot ask a general assistant anything.</p></blockquote>
      <div class="prose">
        <p>ZearnAI exists because exam material in Cameroon is scarce and unevenly distributed. A student with a clean textbook and a fast connection can ask a general assistant anything. A student with a photocopied past paper and a phone cannot.</p>
        <p>Z-Team Lingua exists because a mobile wallet is only useful if you can read the fee screen. The extension does not ask a bank to rebuild its product in Fulfulde; it meets the interface where it is.</p>
        <p>I also teach. I wrote and delivered a three-session beginner Python course designed for classrooms with no projector and unreliable internet, the constraints most tutorials quietly assume away.</p>
      </div>
    </div>
  </section>

  <section class="section container">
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
  </section>`;

  return layout({
    title: 'About — Neumbi Kemgang Zeusse',
    description:
      'Backend and AI engineer in Douala. Laravel, Python, TypeScript. Studying software engineering at ENSPD.',
    canonical: '/about/',
    body,
    jsonLd: [
      {
        '@type': 'ProfilePage',
        name: 'About Neumbi Kemgang Zeusse',
        url: `${SITE}/about/`,
        mainEntity: { '@type': 'Person', name: identity.name },
      },
    ],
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
          (service, i) => `<div class="work-row reveal" style="--index:${i}">
        <span class="work-index" aria-hidden="true">—</span>
        <span class="work-body">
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
    <ol class="process">
      ${process
        .map(
          ([step, title, body], i) => `<li class="process-step reveal" style="--index:${i}">
        <span class="process-num mono">${step}</span>
        <h3>${esc(title)}</h3>
        <p>${esc(body)}</p>
      </li>`
        )
        .join('\n      ')}
    </ol>
  </section>

  <section class="section container">
    <div class="impact-grid">
      <div>
        <span class="kicker">Selected engagement</span>
        <h2>Rental management for a Douala property operator</h2>
      </div>
      <div class="prose">
        <p>A two-person engagement to design and deliver a rental-management platform: buildings, units, tenants, leases, rent, receipts, and a tenant portal. The work started with a phased delivery plan, a cost model in XAF, and an explicit decision not to hold client funds.</p>
        <p>The architecture is a Laravel API with a Filament admin, a PWA first, and a Flutter client second. The first release is the core rental loop; payments and messaging follow. The client funds infrastructure; the engagement covers design, implementation, and operation.</p>
        <p class="kicker">Client name withheld. Details shared with permission.</p>
      </div>
    </div>
  </section>

  <section class="section container">
    <div class="closing">
      <div>
        <span class="kicker">Start a conversation</span>
        <h2>Tell me the problem, not the solution.</h2>
      </div>
      <div class="closing-body">
        <p>Tell me the problem, who has it, and what a useful first version would change. I will reply with a scope, a rough timeline, and an honest answer about whether I am the right person for it.</p>
        <div class="actions">
          <a class="btn" href="mailto:${identity.email}?subject=${encodeURIComponent('Project enquiry')}">Email me about a project</a>
          <a class="btn btn-ghost" href="/work/">See the work</a>
        </div>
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

cpSync('public', DIST, { recursive: true });
cpSync('src/styles', join(DIST, 'styles'), { recursive: true });
mkdirSync(join(DIST, 'cv'), { recursive: true });
cpSync('src/cv/cv.html', join(DIST, 'cv', 'index.html'));

console.log(`build: ${urls.length + 1} pages → dist/`);
