# G1 evidence

**Date:** 2026-11-29
**Scope:** site core, design system, four case studies, CV, content checks.

## Lighthouse

Run against the local build (`node scripts/serve.mjs`), mobile preset:

| Page | Perf | A11y | Best practices | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| `/` | 100 | 100 | 100 | 100 | 1.1 s | 0 | 0 ms |
| `/work/` | 100 | 100 | 100 | 100 | 1.1 s | 0 | 0 ms |
| `/work/zearn-ai/` | 100 | 100 | 100 | 100 | 1.1 s | 0 | 0 ms |
| `/about/` | 100 | 100 | 100 | 100 | 1.1 s | 0 | 0 ms |

Full summary: `lighthouse.json`.

One fix was required to reach 100 accessibility: `--meta` was `#8a8578`
(3.26:1 on parchment) and became `#726c60` (4.62:1).

## Content verification

```
verify-numbers: OK — 10 pages, all numerals traced to data.
verify-links: OK — 16 unique internal targets resolve.
verify-claims: OK — 4 case studies, structured and honest.
verify-a11y: OK — landmarks, lang, single h1, alt text, unique ids.
```

## Screenshots

`home-1440.png`, `home-768.png`, `home-390.png`,
`case-1440.png`, `case-768.png`, `case-390.png`.

## Reproduce

```bash
npm run build
node scripts/serve.mjs &
node <path-to-lighthouse>/cli/index.js http://localhost:4321/ \
  --chrome-flags="--headless --no-sandbox" \
  --output=json --output-path=/tmp/lh.json
```

## Still required before signing G1

- H-06: photo and About narrative approval
- H-07: final availability line
- Human sign-off comment: `GATE G1 SIGNED <date> <initials>`
