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

## Editing rules

1. **Never type a number directly into a page.** Add it to `src/data/metrics.json`
   first, then reference it. `npm run verify:numbers` enforces this.
2. **A case study needs three decisions, each with a stated cost, and a limits
   section.** `npm run verify:claims` enforces this.
3. **The accent is teal, the canvas is parchment, and there is no third colour.**
   See `docs/design.md`.
4. **No client-side framework** unless a component genuinely needs state. The
   first-load JavaScript budget is 30 KB.

## Status

See `STATUS.md`. The custom domain is deliberately deferred; the site is built to
run on any static host until the domain is purchased.
