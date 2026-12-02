# zeusse-neumbi.me

The portfolio of **Neumbi Kemgang Zeusse** — backend and AI engineer in Douala.

The site takes one position seriously: **every claim carries its source.** Numbers
come from a metrics file, case studies end with what does not work, and a build
step fails if a numeral on the page cannot be traced to data.

## Stack

- A zero-dependency Node ESM build (`scripts/build.mjs`) — no install step
- Hand-written CSS from a print/editorial token system
- Static HTML output, deployed to any static host
- Content in JSON under `src/data/`, so the site, the CV, and the profile can
  share one source of truth later
- One inline script: progressive motion, the citation widget, and the work
  preview rail. No framework, no runtime dependencies

The build decision is recorded in `docs/decisions/0001-zero-dependency-build.md`.
It exists because the framework install was not reproducible on a slow
connection, and because a portfolio whose build can fail is a poor advertisement.

## Commands

```bash
npm run build       # static build to dist/ (~50 ms, no dependencies)
npm run dev         # build and serve on http://localhost:4321
npm run preview     # serve the existing dist/

npm run verify      # numbers + links + case-study claims + static a11y
npm run verify:numbers # every numeral on the site must exist in src/data/
npm run verify:links   # no broken internal links
npm run verify:claims  # every case study has 3 decisions and a limits section
npm run verify:a11y    # lang, h1, alt text, skip link, unique ids
```

Run `npm run build && npm run verify` before every pull request.

## Structure

```
scripts/
├── build.mjs           the static site builder
├── serve.mjs           local preview server
└── verify-*.mjs        content and accessibility checks
src/
├── data/
│   ├── identity.json      name, links, availability
│   ├── metrics.json       every number shown on the site
│   ├── case-studies.json  the four case studies
│   └── projects.json      supporting work
└── styles/{tokens,base}.css
docs/
├── design.md              design authority
└── decisions/             ADRs
```

## Design

The visual system is **The Living Document**: editorial print with purposeful
motion. Read `docs/design.md` before changing anything visual.

- Palette: parchment `#F5F1E8`, ink `#141413`, one teal accent `#0E5C57`
- Composition: asymmetric grid, sticky case rail, pull quotes, inline SVG
  architecture diagrams
- Motion: exact tokens from OpenDesign's `animate` skill; content visible by
  default; reduced-motion paths; no count-up on evidence numbers
- The H1 animates transform only, never opacity, to protect LCP

Design skills are vendored in `.opencode/skills/` from OpenDesign:
`animate`, `emil-design-eng`, `emilkowalski-motion`. Craft rules are in
`docs/design/craft/`.

## SEO

Every page is checked by `scripts/verify-seo.mjs`: unique title and description,
absolute canonical, OG image, valid JSON-LD, sitemap coverage, robots and
`llms.txt`. Run `npm run verify:seo` after any content change.

## Editing rules

1. **Never type a number directly into a page.** Add it to `src/data/metrics.json`
   first, then reference it. `npm run verify:numbers` enforces this.
2. **A case study needs three decisions, each with a stated cost, and a limits
   section.** `npm run verify:claims` enforces this.
3. **The accent is teal, the canvas is parchment, and there is no third colour.**
   See `docs/design.md`.
4. **No client-side framework** unless a component genuinely needs state. The
   first-load JavaScript budget is 30 KB.

## Licence

Code is MIT. Case studies, copy, and personal images are © 2026 Neumbi
Kemgang Zeusse. See `LICENSE`.

## Status

See `STATUS.md`. The custom domain is deliberately deferred; the site is built to
run on any static host until the domain is purchased.
